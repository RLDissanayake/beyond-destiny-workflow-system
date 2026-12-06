import express from "express";
import pool from "../db.js";
import authenticateToken from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
const router=express.Router();
router.use(authenticateToken,authorizeRoles("Manager"));
const validId=id=>Number.isInteger(Number(id))&&Number(id)>0&&Number(id)<=2147483647;
const error=(res,e)=>{console.error(e);return res.status(e.code==='23505'?409:500).json({message:e.code==='23505'?'A status with this name already exists.':'Status operation failed.'});};
router.get('/',async(req,res)=>{try{return res.json((await pool.query('SELECT * FROM manager_status_settings ORDER BY display_order,status_id')).rows);}catch(e){return error(res,e);}});
async function save(req,res,edit){try{
 const {name,color,description,defaultTaskState,isActive=true}=req.body;
 if((edit&&!validId(req.params.id))||typeof name!=='string'||!name.trim()||name.trim().length>100||typeof color!=='string'||!/^#[0-9a-f]{6}$/i.test(color)||typeof description!=='string'||!description.trim()||description.trim().length>100||typeof isActive!=='boolean'||(defaultTaskState!=null&&typeof defaultTaskState!=='string'))return res.status(400).json({message:'Invalid status details.'});
 const values=[name.trim(),color,description.trim(),defaultTaskState||null,isActive];
 const sql=edit?'UPDATE manager_status_settings SET name=$1,color=$2,description=$3,default_task_state=$4,is_active=$5 WHERE status_id=$6 RETURNING *':'INSERT INTO manager_status_settings(name,color,description,default_task_state,is_active,display_order) VALUES($1,$2,$3,$4,$5,(SELECT COALESCE(MAX(display_order),0)+1 FROM manager_status_settings)) RETURNING *';
 if(edit)values.push(req.params.id);
 const r=(await pool.query(sql,values)).rows[0];if(!r)return res.status(404).json({message:'Status not found.'});return res.status(edit?200:201).json(r);
 }catch(e){return error(res,e);}}
router.post('/',(req,res)=>save(req,res,false));
router.put('/:id',(req,res)=>save(req,res,true));
router.patch('/:id/active',async(req,res)=>{try{if(!validId(req.params.id)||typeof req.body.isActive!=='boolean')return res.status(400).json({message:'Invalid status.'});const r=(await pool.query('UPDATE manager_status_settings SET is_active=$1 WHERE status_id=$2 RETURNING *',[req.body.isActive,req.params.id])).rows[0];return r?res.json(r):res.status(404).json({message:'Status not found.'});}catch(e){return error(res,e);}});
router.delete('/:id',async(req,res)=>{try{if(!validId(req.params.id))return res.status(400).json({message:'Invalid status ID.'});const r=await pool.query('DELETE FROM manager_status_settings WHERE status_id=$1',[req.params.id]);return r.rowCount?res.json({success:true}):res.status(404).json({message:'Status not found.'});}catch(e){return error(res,e);}});
export default router;
