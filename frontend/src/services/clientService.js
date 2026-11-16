import { clients as mockClients } from '../data/clients'

const USE_MOCK = true 
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export async function getClients({ search='', page=1, limit=5}={}){
    if(USE_MOCK){
        const q = search.trim().toLowerCase()
        const filtered = q
        ? mockClients.filters((c) =>
        [c.id, c.name,c.email,c.phone].some((v) => v.toLowerCase().includes(q))
        )
    :mockClients
    const start = (page-1)*limit
    return{clients: filtered.slice(start, start+limit), total: filtered.length}
}
const token = localStorage.getItem('token')
const params = new URLSearchParams({ search,page,limit})
const res = await fetch(`${BASE_URL}/CLIENTS?${params}`,{
    headers: token ? { Authorization: `Bearer ${token}`}: {},
})
if(!res.ok) throw new Error('Could not load clients.')
    return res.json()
}