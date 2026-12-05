import { api,dateOnly } from './managerApi';
const map=r=>({id:r.status_id,name:r.name,color:r.color,description:r.description,defaultTaskState:r.default_task_state,displayOrder:r.display_order,isActive:r.is_active,createdAt:dateOnly(r.created_at)});
export async function getStatuses(){const statuses=(await api('/statuses')).map(map);return {statuses,total:statuses.length};}
export async function createStatus(d){return map(await api('/statuses','POST',d));}
export async function updateStatus(id,d){return map(await api(`/statuses/${id}`,'PUT',d));}
export async function updateStatusActive(id,isActive){return map(await api(`/statuses/${id}/active`,'PATCH',{isActive}));}
export async function deleteStatus(id){return api(`/statuses/${id}`,'DELETE');}
