import { api,paginate,dateOnly } from './managerApi.js';
function map(r) {
  const category=r.category_name || '';const p=r.selected_package || '';const lower=category.toLowerCase();
  return {...r,id:String(r.client_id),name:[r.groom_full_name,r.bride_full_name].filter(Boolean).join(' & '),groomName:r.groom_full_name || '',brideName:r.bride_full_name || '',phone:r.primary_contact || '',email:r.email || '',address:r.address || '',photo:null,eventType:r.event_type || '',functionDate:dateOnly(r.function_date),session:r.session || '',venue:r.location || '',packageId:r.package_id,packageName:p,packageCategory:category,photography:lower.includes('photography')?p:'—',videography:lower.includes('videography')?p:'—',additionalDetails:r.additional_details || '',createdAt:dateOnly(r.created_at)};
}
function payload(d) { return {groom_full_name:d.groomName,bride_full_name:d.brideName,primary_contact:d.phone,email:d.email,address:d.address,event_type:d.eventType,function_date:d.functionDate,session:d.session,location:d.venue,package_id:Number(d.packageId),additional_details:d.additionalDetails}; }
export async function getClients(options={limit:5}) {return paginate((await api('/clients')).map(map),options,'clients',['id','name','email','phone']);}
export async function createClient(d) {return map((await api('/clients','POST',payload(d))).client);}
export async function updateClient(id,d) {return map((await api(`/clients/${id}`,'PUT',payload(d))).client);}
const templates={album:[['album-design','Album design reviewed'],['album-final','Final album verified']],enlargement:[['enlargement-review','Enlargement reviewed'],['enlargement-final','Final enlargement verified']],doneAndDusted:[['delivery-check','Applicable deliverables checked'],['client-handover','Client handover confirmed']]};
const textItem = item =>
    typeof item === 'string'
        ? item
        : item?.name ||
          item?.label ||
          item?.title ||
          item?.description ||
          '';
export async function getClientProfile(id,requestedProjectId) {
  const raw=await api(`/clients/${id}`);const c=map(raw);
  const projects=(await api('/projects')).filter(p=>String(p.client_id)===String(id));
  const p=requestedProjectId ? projects.find(p=>String(p.project_id)===String(requestedProjectId)) : projects[0];
  if(requestedProjectId && !p)throw new Error('Project not found for this client.');
  const [workflow,tasks,saved]=p?await Promise.all([api(`/projects/${p.project_id}/workflow`),api(`/projects/${p.project_id}/tasks`),api(`/clients/${id}/checklists/${p.project_id}`)]):[null,[],[]];
  const checklists=Object.fromEntries(Object.entries(templates).map(([group,items])=>[group,items.map(([id,label])=>({id,label,done:saved.some(r=>r.item_key===id&&r.done)}))]));
  const services=['photography','videography'].filter(s=>c.packageCategory.toLowerCase().includes(s));
  const included=[...(raw.package_items||[]).map(textItem),...(raw.package_variants||[]).map(textItem),...(raw.package_inclusions?[raw.package_inclusions]:[])];
  const pkg={name:c.packageName,services:raw.package_description?[raw.package_description]:[],included};
  const packageDetails=Object.fromEntries(services.map(s=>[s,pkg]));
  const stageTasks=Object.fromEntries((workflow?.stages||[]).map(s=>[s.stage.toLowerCase(),{total:s.total_tasks||0,done:s.completed_tasks||0,started:s.status==='In Progress'?1:0}]));
  return {...c,clientName:c.name,client:c,projects:projects.map(p=>({id:String(p.project_id),code:p.project_code,name:p.project_name})),projectDbId:p?.project_id,projectId:p?.project_code||'—',eventDate:dateOnly(p?.event_date)||c.functionDate,location:c.venue||'—',team:[...new Set(tasks.flatMap(t=>(t.assigned_staff||[]).map(s=>s.staff_name)))].join(', ')||'—',services,package:packageDetails,packageSummary:pkg,projectStatus:p?.current_stage||'No project',stageTasks,workflowStages:workflow?.stages||[],checklists};
}
export async function saveClientProfile(id,checklists,projectId,boxKey) {
  if(!projectId)throw new Error('Create a project first.');
  const items=(checklists[boxKey]||[]).map(({id,done})=>({id,done}));
  await api(`/clients/${id}/checklists/${projectId}`,'PUT',{items});
  return getClientProfile(id,projectId);
}
