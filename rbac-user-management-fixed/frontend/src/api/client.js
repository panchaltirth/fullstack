import axios from 'axios';
let accessToken=null;
export const setAccessToken=t=>{accessToken=t;};
const api=axios.create({baseURL:import.meta.env.VITE_API_URL||'http://localhost:5000/api',withCredentials:true});
api.interceptors.request.use(config=>{if(accessToken)config.headers.Authorization=`Bearer ${accessToken}`;return config;});

// One shared refresh promise prevents multiple simultaneous 401 responses rotating the same cookie.
let refreshPromise=null;
api.interceptors.response.use(r=>r,async error=>{
 const original=error.config;
 const skip=['/auth/login','/auth/refresh','/auth/forgot-password','/auth/verify-otp','/auth/reset-password'];
 if(error.response?.status===401&&original&&!original._retry&&!skip.some(x=>original.url?.includes(x))){
  original._retry=true;
  try{
   if(!refreshPromise)refreshPromise=axios.post(`${api.defaults.baseURL}/auth/refresh`,{}, {withCredentials:true}).finally(()=>{refreshPromise=null;});
   const {data}=await refreshPromise;accessToken=data.accessToken;
   original.headers={...original.headers,Authorization:`Bearer ${accessToken}`};
   return api(original);
  }catch(e){accessToken=null;window.dispatchEvent(new Event('auth:expired'));return Promise.reject(e);}
 }
 return Promise.reject(error);
});
export default api;
