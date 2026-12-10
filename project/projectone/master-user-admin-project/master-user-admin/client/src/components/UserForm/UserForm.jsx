import { useEffect } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { joiResolver } from '@hookform/resolvers/joi';
import Select from 'react-select';
import { userSchema } from '../../validation/user.schema.js';

const countries = ['India','USA','UK','Canada','Australia'];
const languages = [{value:'english',label:'English'},{value:'hindi',label:'Hindi'},{value:'gujarati',label:'Gujarati'},{value:'spanish',label:'Spanish'}];
const skills = ['JavaScript','React','Node.js','Express','SQL','MongoDB'];
const emptyExperience = () => ({ id: crypto.randomUUID(), name:'', gender:'male', languages:[], skills:[], date:'', newSingleFile:null, newMultipleFiles:[], existingSingleFile:null, existingMultipleFiles:[] });
export const emptyUser = () => ({ id:null,name:'',email:'',password:'',age:'',gender:'male',country:'',skills:[],languages:[],bio:'',date:'',employmentStatus:'employed',companyName:'',profilePicture:null,existingProfilePicture:null,documents:[],existingDocuments:[],experiences:[emptyExperience()],deletedProfilePictureId:null,deletedDocumentIds:[],deletedExperienceSingleFileIds:[],deletedExperienceMultipleFileIds:[] });

function ErrorText({ error }) { return error ? <p className="error">{error.message}</p> : null; }

export default function UserForm({ editingUser, onSaved, createMutation, updateMutation }) {
  const { register, control, handleSubmit, reset, setValue, watch, formState:{ errors, isDirty, isSubmitting } } = useForm({ defaultValues: emptyUser(), resolver: joiResolver(userSchema), mode:'onBlur' });
  const { fields, append, remove } = useFieldArray({ control, name:'experiences' });
  const editing = Boolean(editingUser);
  const country = watch('country');
  const profilePicture = watch('profilePicture');
  const documents = watch('documents') || [];

  useEffect(() => { reset(editingUser ? { ...emptyUser(), ...editingUser, password:'', profilePicture:null, documents:[], experiences:editingUser.experiences?.map(e=>({...e,newSingleFile:null,newMultipleFiles:[],existingSingleFile:e.singleFile,existingMultipleFiles:e.multipleFiles || []})) || [emptyExperience()] } : emptyUser()); }, [editingUser, reset]);

  function removeExistingDocument(id) { setValue('existingDocuments', (watch('existingDocuments')||[]).filter(f=>f.id!==id), {shouldDirty:true}); setValue('deletedDocumentIds', [...(watch('deletedDocumentIds')||[]), id], {shouldDirty:true}); }
  function removeNewDocument(index) { setValue('documents', documents.filter((_,i)=>i!==index), {shouldDirty:true}); }

  function buildFormData(data) {
    const fd = new FormData();
    ['name','email','password','age','gender','country','bio','date','employmentStatus','companyName'].forEach(k => fd.append(k, data[k] ?? ''));
    fd.append('skills', JSON.stringify(data.skills || [])); fd.append('languages', JSON.stringify(data.languages || []));
    fd.append('experiences', JSON.stringify((data.experiences||[]).map(e=>({ id:e.id,name:e.name,gender:e.gender,languages:e.languages||[],skills:e.skills||[],date:e.date||'' }))));
    fd.append('deletedProfilePictureId', data.deletedProfilePictureId || '');
    fd.append('deletedDocumentIds', JSON.stringify(data.deletedDocumentIds || []));
    fd.append('deletedExperienceSingleFileIds', JSON.stringify(data.deletedExperienceSingleFileIds || []));
    fd.append('deletedExperienceMultipleFileIds', JSON.stringify(data.deletedExperienceMultipleFileIds || []));
    if (data.profilePicture?.[0]) fd.append('profilePicture', data.profilePicture[0]);
    (data.documents || []).forEach(f => fd.append('documents', f));
    (data.experiences||[]).forEach((e,i)=>{
      if (e.newSingleFile?.[0]) fd.append(`experience_${i}_singleFile`, e.newSingleFile[0]);
      (e.newMultipleFiles || []).forEach(f => fd.append(`experience_${i}_multipleFiles`, f));
    });
    return fd;
  }

  async function submit(data) { const fd = buildFormData(data); if (editing) await updateMutation.mutateAsync({id:editingUser.id,formData:fd}); else await createMutation.mutateAsync(fd); onSaved(); }

  return <form className="card form" onSubmit={handleSubmit(submit)}>
    <div className="section-heading"><div><h2>{editing?'Edit User':'Create User'}</h2><p>{isDirty?'Unsaved changes':'Ready'}</p></div>{editing && <button type="button" className="secondary" onClick={()=>reset(emptyUser())}>Cancel</button>}</div>
    <div className="grid-2">
      <label>Name<input {...register('name')} /> <ErrorText error={errors.name}/></label>
      <label>Email<input type="email" {...register('email')} /> <ErrorText error={errors.email}/></label>
      <label>Password<input type="password" placeholder={editing?'Leave blank to keep old password':''} {...register('password')} /> <ErrorText error={errors.password}/></label>
      <label>Age<input type="number" {...register('age')} /> <ErrorText error={errors.age}/></label>
      <label>Country<select {...register('country')}><option value="">Select country</option>{countries.map(c=><option key={c}>{c}</option>)}</select><ErrorText error={errors.country}/></label>
      <fieldset><legend>Gender</legend>{['male','female','other'].map(g=><label className="inline" key={g}><input type="radio" value={g} {...register('gender')}/>{g}</label>)}</fieldset>
    </div>
    <label>Skills<div className="check-grid">{skills.map(s=><label className="inline" key={s}><input type="checkbox" value={s} {...register('skills')}/>{s}</label>)}</div></label>
    <label>Languages<Controller name="languages" control={control} render={({field})=><Select isMulti options={languages} value={languages.filter(x=>field.value?.includes(x.value))} onChange={v=>field.onChange(v.map(x=>x.value))}/>} /></label>
    <label>Bio<textarea rows="4" {...register('bio')}/></label>
    <label>Date<input type="date" {...register('date')}/></label>
    <label>Employment Status<select {...register('employmentStatus')}><option value="employed">Employed</option><option value="student">Student</option><option value="freelancer">Freelancer</option><option value="unemployed">Unemployed</option></select></label>
    {watch('employmentStatus') === 'employed' && <label>Company Name<input {...register('companyName')} placeholder="Conditional field: shown only for employed users" /></label>

    <div className="file-section"><h3>Profile Picture</h3>{watch('existingProfilePicture') && <div className="file-row"><img src={watch('existingProfilePicture').url} className="thumb"/><span>Existing profile picture</span><button type="button" className="danger" onClick={()=>{setValue('deletedProfilePictureId',watch('existingProfilePicture').id,{shouldDirty:true});setValue('existingProfilePicture',null,{shouldDirty:true})}}>Remove</button></div>}<input type="file" accept="image/*" {...register('profilePicture')}/>{profilePicture?.[0] && <small>{profilePicture[0].name}</small>}</div>
    <div className="file-section"><h3>Documents</h3>{(watch('existingDocuments')||[]).map(f=><div className="file-row" key={f.id}><span>📄 {f.originalName}</span><button type="button" className="danger" onClick={()=>removeExistingDocument(f.id)}>Remove</button></div>)}{documents.map((f,i)=><div className="file-row" key={`${f.name}-${i}`}><span>📄 {f.name}</span><button type="button" className="danger" onClick={()=>removeNewDocument(i)}>Remove</button></div>)}<input type="file" multiple accept="image/*,.pdf" {...register('documents')}/></div>

    <section><div className="section-heading"><h3>Experiences</h3><button type="button" onClick={()=>append(emptyExperience())}>+ Add Experience</button></div>{fields.map((field,index)=><div className="nested" key={field.id}><div className="section-heading"><h4>Experience {index+1}</h4><button type="button" className="danger" onClick={()=>remove(index)}>Remove</button></div><div className="grid-2"><label>Name<input {...register(`experiences.${index}.name`)} /><ErrorText error={errors.experiences?.[index]?.name}/></label><label>Gender<select {...register(`experiences.${index}.gender`)}><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></select></label><label>Start Date<input type="date" {...register(`experiences.${index}.date`)} /></label><label>Skills<div className="check-grid">{skills.map(s=><label className="inline" key={s}><input type="checkbox" value={s} {...register(`experiences.${index}.skills`)}/>{s}</label>)}</div></label></div><label>Experience Languages<Controller name={`experiences.${index}.languages`} control={control} render={({field})=><Select isMulti options={languages} value={languages.filter(x=>field.value?.includes(x.value))} onChange={v=>field.onChange(v.map(x=>x.value))}/>} /></label><label>Single file<input type="file" accept="image/*,.pdf" {...register(`experiences.${index}.newSingleFile`)}/></label><label>Multiple files<input type="file" multiple accept="image/*,.pdf" {...register(`experiences.${index}.newMultipleFiles`)}/></label>{field.existingSingleFile && <div className="file-row"><span>Existing: {field.existingSingleFile.originalName}</span></div>}{(field.existingMultipleFiles||[]).map(f=><div className="file-row" key={f.id}><span>Existing: {f.originalName}</span></div>)}</div>)}</section>
    <div className="form-actions"><button type="submit" disabled={isSubmitting || createMutation.isPending || updateMutation.isPending}>{isSubmitting?'Saving...':editing?'Update User':'Create User'}</button></div>
  </form>;
}
