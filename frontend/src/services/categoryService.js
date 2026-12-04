import { api,paginate,dateOnly } from './managerApi.js';
const map = r => ({id:r.category_id,name:r.name,typeCode:r.type_code || '',description:r.description || '',displayOrder:r.display_order,isActive:r.is_active,createdAt:dateOnly(r.created_at)});
const payload = d => ({name:d.name?.trim(),type_code:d.typeCode?.trim() || null,description:d.description?.trim() || null,display_order:Number(d.displayOrder),is_active:d.isActive ?? true});
export async function getCategories(options) { return paginate((await api('/categories')).map(map),options,'categories',['name','description']); }
export async function createCategory(d) { return map((await api('/categories','POST',payload(d))).category); }
export async function updateCategory(id,d) { const old = map(await api(`/categories/${id}`)); return map((await api(`/categories/${id}`,'PUT',payload({...old,...d}))).category); }
export async function deleteCategory(id) { await api(`/categories/${id}`,'DELETE'); return {success:true}; }
