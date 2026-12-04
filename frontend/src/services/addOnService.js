import { api,paginate,dateOnly,price } from './managerApi.js';
const map = r => ({id:r.add_on_id,categoryId:r.category_id,categoryName:r.category_name || '',name:r.name,pricingModel:r.pricing_model === 'On Request' ? 'on_request' : 'fixed',basePrice:r.base_price == null ? null : Number(r.base_price),description:r.description || '',displayOrder:r.display_order,isActive:r.is_active,createdAt:dateOnly(r.created_at)});
function payload(d) {
  if (!['fixed','on_request'].includes(d.pricingModel)) throw new Error('Invalid pricing model.');
  return {name:d.name?.trim(),category_id:Number(d.categoryId),pricing_model:d.pricingModel === 'on_request' ? 'On Request' : 'Fixed Price',base_price:d.pricingModel === 'on_request' ? null : price(d.basePrice),description:d.description?.trim() || null,display_order:Number(d.displayOrder),is_active:d.isActive ?? true};
}
export async function getAddOns(options) { return paginate((await api('/addons')).map(map),options,'addOns',['name','categoryName','description']); }
export async function createAddOn(d) { return map((await api('/addons','POST',payload(d))).addon); }
export async function updateAddOn(id,d) { const old = map(await api(`/addons/${id}`)); return map((await api(`/addons/${id}`,'PUT',payload({...old,...d}))).addon); }
export async function deleteAddOn(id) { await api(`/addons/${id}`,'DELETE'); return {success:true}; }
