import {useState} from 'react';import {Link,useNavigate} from 'react-router-dom';import {useAuth} from '../context/AuthContext';import api from '../api/client';
function Card({title,children}){return <div className="auth-page"><div className="auth-card"><h1>{title}</h1>{children}</div></div>;}
export function Login(){const {login}=useAuth(),nav=useNavigate();const [email,setEmail]=useState('admin@example.com'),[password,setPassword]=useState('Admin@12345'),[error,setError]=useState('');
 async function submit(e){e.preventDefault();setError('');try{const u=await login(email,password);nav(`/${u.role}/dashboard`,{replace:true});}catch(x){setError(x.response?.data?.message||'Login failed.');}}
 return <Card title="Sign in"><form onSubmit={submit}><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>{error&&<p className="error">{error}</p>}<button className="primary full">Login</button><p><Link to="/forgot-password">Forgot password?</Link></p><small>Accounts can only be created by an administrator.</small></form></Card>;
}
export function Forgot(){const [email,setEmail]=useState(''),[msg,setMsg]=useState(''),[err,setErr]=useState('');
 async function submit(e){e.preventDefault();try{const r=await api.post('/auth/forgot-password',{email});setMsg(r.data.message);}catch(x){setErr(x.response?.data?.message||'Request failed.');}}
 return <Card title="Forgot password"><form onSubmit={submit}><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label>{msg&&<p className="success">{msg}</p>}{err&&<p className="error">{err}</p>}<button className="primary full">Send OTP</button><Link to="/reset-password">I have an OTP</Link></form></Card>;
}
export function Reset(){const [f,setF]=useState({email:'',otp:'',newPassword:''}),[msg,setMsg]=useState(''),[err,setErr]=useState('');
 const change=e=>setF(o=>({...o,[e.target.name]:e.target.value}));
 async function verify(){setErr('');try{const r=await api.post('/auth/verify-otp',{email:f.email,otp:f.otp});setMsg(r.data.message);}catch(x){setErr(x.response?.data?.message||'OTP verification failed.');}}
 async function submit(e){e.preventDefault();setErr('');try{const r=await api.post('/auth/reset-password',f);setMsg(r.data.message);}catch(x){setErr(x.response?.data?.message||'Reset failed.');}}
 return <Card title="Reset password"><form onSubmit={submit}><label>Email<input name="email" type="email" value={f.email} onChange={change} required/></label><label>OTP<input name="otp" value={f.otp} onChange={change} maxLength="6" required/></label><button type="button" className="secondary full" onClick={verify}>Verify OTP</button><label>New password<input name="newPassword" type="password" minLength="8" value={f.newPassword} onChange={change} required/></label>{msg&&<p className="success">{msg}</p>}{err&&<p className="error">{err}</p>}<button className="primary full">Reset password</button></form></Card>;
}
