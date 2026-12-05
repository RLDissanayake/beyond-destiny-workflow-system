import express from "express";
import pool from "../db.js";
import authenticateToken from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import ownerReadAccess from "../middleware/ownerReadAccess.js";

const router = express.Router();

router.use(authenticateToken);

const managerOnly = authorizeRoles("Manager");
const clientRead = ownerReadAccess("clients", "Manager");
const projectRead = ownerReadAccess("projects", "Manager");

const validId = v => Number.isInteger(Number(v)) && Number(v) > 0 && Number(v) <= 2147483647;

const fail = (status,message) => Object.assign(new Error(message),{httpStatus:status});

const handle = (res,e) => { if (!e.httpStatus) console.error(e); return res.status(e.httpStatus || (['22P02','22007','22008','22001','23514'].includes(e.code) ? 400 : 500)).json({message:e.httpStatus ? e.message : 'Client operation failed.'}); };
const query = `SELECT c.*, c.function_date::text AS function_date, pc.name AS category_name, p.items AS package_items,p.variants AS package_variants,p.inclusions AS package_inclusions,p.description AS package_description FROM clients c LEFT JOIN packages p ON c.package_id=p.package_id LEFT JOIN package_categories pc ON p.category_id=pc.category_id`;
router.get('/', clientRead,async(req,res)=>{try {return res.json((await pool.query(query+' ORDER BY c.client_id DESC')).rows);} catch(e){return handle(res,e);}});
router.get('/:id', clientRead,async(req,res)=>{try {if(!validId(req.params.id))throw fail(400,'Invalid client ID.');const r=(await pool.query(query+' WHERE c.client_id=$1',[req.params.id])).rows[0];if(!r)throw fail(404,'Client not found.');return res.json(r);}catch(e){return handle(res,e);}});
async function save(req,res,editing) {
  let db;
  try {
    const {groom_full_name,bride_full_name,primary_contact,email,address,event_type,function_date,session,location,package_id,additional_details,selected_package} = req.body;
    if (![groom_full_name,primary_contact,email,event_type,function_date].every(v=>typeof v==='string' && v.trim()) || (event_type==='Wedding' && !(typeof bride_full_name==='string' && bride_full_name.trim()))) throw fail(400,'Please fill in all required client details.');
    if(editing && !validId(req.params.id))throw fail(400,'Invalid client ID.');
    if(!validId(package_id))throw fail(400,'Select a valid package.');
    db=await pool.connect(); await db.query('BEGIN');
    let old=null;
    if(editing){old=(await db.query('SELECT * FROM clients WHERE client_id=$1 FOR UPDATE',[req.params.id])).rows[0];if(!old)throw fail(404,'Client not found.');}
    const pkg=(await db.query('SELECT p.*,c.is_active AS category_active FROM packages p JOIN package_categories c ON p.category_id=c.category_id WHERE p.package_id=$1 FOR SHARE OF p,c',[package_id])).rows[0];
    const same=old && Number(old.package_id)===Number(package_id) && old.event_type===event_type;
    if(!pkg || (!same && (!pkg.is_active || !pkg.category_active || pkg.event_type!==event_type)))throw fail(400,'Select an active package for this event type.');
    const vals=[bride_full_name?.trim() || '',groom_full_name.trim(),primary_contact.trim(),email.trim(),address || null,event_type,function_date,session || null,location || null,same ? old.selected_package || pkg.name : pkg.name,additional_details || null,pkg.package_id,same ? old.package_price ?? pkg.base_price : pkg.base_price];
    const cols=['bride_full_name','groom_full_name','primary_contact','email','address','event_type','function_date','session','location','selected_package','additional_details','package_id','package_price'];
    const sql=editing ? `UPDATE clients SET ${cols.map((c,i)=>`${c}=$${i+1}`).join(',')} WHERE client_id=$14 RETURNING *` : `INSERT INTO clients (${cols.join(',')}) VALUES (${cols.map((_,i)=>`$${i+1}`).join(',')}) RETURNING *`;
    if(editing) vals.push(req.params.id);
    const client=(await db.query(sql,vals)).rows[0];
    await db.query('COMMIT');return res.status(editing?200:201).json({message:editing?'Client updated successfully.':'Client created successfully.',client});
  } catch(e){if(db)await db.query('ROLLBACK').catch(console.error);return handle(res,e);}finally{if(db)db.release();}
}
router.post('/', managerOnly,(req,res)=>save(req,res,false));
router.put('/:id', managerOnly,(req,res)=>save(req,res,true));
const keys = ['album-design','album-final','enlargement-review','enlargement-final','delivery-check','client-handover'];
router.get('/:id/checklists/:projectId', clientRead, projectRead,async(req,res)=>{
  try {const {id,projectId}=req.params;if(!validId(id)||!validId(projectId))throw fail(400,'Invalid ID.');const p=(await pool.query('SELECT project_id FROM projects WHERE client_id=$1 AND project_id=$2',[id,projectId])).rows[0];if(!p)throw fail(404,'Project not found for this client.');return res.json((await pool.query('SELECT item_key,done FROM project_checklist_items WHERE project_id=$1',[projectId])).rows);}catch(e){return handle(res,e);}
});
router.put('/:id/checklists/:projectId', managerOnly,async(req,res)=>{
  let db;
  try {const {id,projectId}=req.params;const {items}=req.body;if(!validId(id)||!validId(projectId)||!Array.isArray(items)||items.length>keys.length||items.some(i=>!i||!keys.includes(i.id)||typeof i.done!=='boolean')||new Set(items.map(i=>i.id)).size!==items.length)throw fail(400,'Invalid checklist.');db=await pool.connect();await db.query('BEGIN');const p=(await db.query('SELECT current_stage FROM projects WHERE client_id=$1 AND project_id=$2 FOR UPDATE',[id,projectId])).rows[0];if(!p)throw fail(404,'Project not found for this client.');if(p.current_stage==='Done & Dusted')throw fail(409,'Completed projects cannot be edited.');for(const i of items)await db.query(`INSERT INTO project_checklist_items(project_id,item_key,done,updated_by_user_id) VALUES($1,$2,$3,$4) ON CONFLICT(project_id,item_key) DO UPDATE SET done=EXCLUDED.done,updated_by_user_id=EXCLUDED.updated_by_user_id,updated_at=now()`,[projectId,i.id,i.done,req.user.user_id]);await db.query('COMMIT');return res.json({message:'Checklist saved.'});}catch(e){if(db)await db.query('ROLLBACK').catch(console.error);return handle(res,e);}finally{if(db)db.release();}
});
export default router;
