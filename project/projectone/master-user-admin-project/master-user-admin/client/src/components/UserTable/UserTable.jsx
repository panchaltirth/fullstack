import { useMemo, useRef, useState } from 'react';
import { AgGridReact } from '@ag-grid-community/react';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import { useInlineUpdate, useBulkDelete, useDeleteUser } from '../../hooks/useUsers.js';
ModuleRegistry.registerModules([AllCommunityModule]);

function AvatarRenderer({value}) { return value?.url ? <img src={value.url} className="grid-avatar"/> : <span>—</span>; }
function DocsRenderer({value}) { return value?.length ? <div className="docs">{value.map(f=><span key={f.id} title={f.originalName}>{f.mimetype?.startsWith('image/')?'🖼️':'📄'}</span>)}</div> : <span>None</span>; }

export default function UserTable({data, pagination, tableState, onStateChange, onEdit}) {
  const [selectedIds,setSelectedIds] = useState([]); const [visibleCols,setVisibleCols] = useState({email:true,age:true,gender:true,country:true,date:true,documents:true}); const gridRef=useRef(null); const inline = useInlineUpdate(); const bulk = useBulkDelete(); const del = useDeleteUser();
  const columns = useMemo(()=>[
    {headerName:'',checkboxSelection:true,headerCheckboxSelection:true,width:55,pinned:'left'},
    {headerName:'Avatar',field:'profilePicture',cellRenderer:AvatarRenderer,editable:false,width:90},
    {headerName:'Name',field:'name',editable:true,sortable:true}, {headerName:'Email',field:'email',editable:true,sortable:true,hide:!visibleCols.email},
    {headerName:'Age',field:'age',editable:true,sortable:true,width:90,hide:!visibleCols.age}, {headerName:'Gender',field:'gender',editable:true,sortable:true,hide:!visibleCols.gender},
    {headerName:'Country',field:'country',editable:true,sortable:true,hide:!visibleCols.country}, {headerName:'Date',field:'date',editable:true,sortable:true,hide:!visibleCols.date},
    {headerName:'Documents',field:'documents',cellRenderer:DocsRenderer,editable:false,hide:!visibleCols.documents},
    {headerName:'Actions',editable:false,sortable:false,cellRenderer:params=><div className="actions"><button onClick={()=>onEdit(params.data)}>Edit</button><button className="danger" onClick={()=>{if(confirm('Delete this user?')) del.mutate(params.data.id)}}>Delete</button></div>}
  ],[del,onEdit]);

  function onSortChanged(event){ const col=event.api.getColumnState().find(c=>c.sort); onStateChange({sortBy:col?.colId || 'createdAt',sortOrder:col?.sort || 'desc',page:1}); }
  function onSelection(event){ const current=event.api.getSelectedRows().map(r=>r.id); setSelectedIds(prev=>[...new Set([...prev.filter(id=>!data.some(r=>r.id===id)),...current])]); }
  function doBulk(){ if(!selectedIds.length) return alert('Select users first.'); if(confirm(`Delete ${selectedIds.length} users?`)) bulk.mutate(selectedIds,{onSuccess:()=>setSelectedIds([])}); }
  const start=(pagination.page-1)*pagination.limit+1; const end=Math.min(pagination.total,pagination.page*pagination.limit);

  return <section className="card"><div className="toolbar"><div><h2>Users</h2><p>{pagination.total} total records</p></div><div className="toolbar-controls"><input placeholder="Search name/email..." value={tableState.search} onChange={e=>onStateChange({search:e.target.value,page:1})}/><select value={tableState.country} onChange={e=>onStateChange({country:e.target.value,page:1})}><option value="">All countries</option>{['India','USA','UK','Canada','Australia'].map(x=><option key={x}>{x}</option>)}</select><select value={tableState.gender} onChange={e=>onStateChange({gender:e.target.value,page:1})}><option value="">All genders</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></select><select value={tableState.limit} onChange={e=>onStateChange({limit:Number(e.target.value),page:1})}><option value="10">10 / page</option><option value="20">20 / page</option><option value="50">50 / page</option><option value="100">100 / page</option></select><button onClick={()=>setVisibleCols(v=>({...v,_menu:!v._menu}))}>Columns</button><button className="danger" onClick={doBulk}>Delete Selected ({selectedIds.length})</button></div></div>{visibleCols._menu && <div className="column-menu">{Object.keys(visibleCols).filter(k=>k!=='_menu').map(k=><label className="inline" key={k}><input type="checkbox" checked={visibleCols[k]} onChange={()=>setVisibleCols(v=>({...v,[k]:!v[k]}))}/>{k}</label>)}</div>}
    <div className="grid-wrap"><AgGridReact ref={gridRef} rowData={data} columnDefs={columns} domLayout="autoHeight" rowSelection="multiple" onSelectionChanged={onSelection} onSortChanged={onSortChanged} onCellValueChanged={e=>{if(e.oldValue!==e.newValue) inline.mutate({id:e.data.id,field:e.colDef.field,value:e.newValue})}} suppressPaginationPanel/></div>
    <div className="pagination"><span>{pagination.total?`${start}-${end} of ${pagination.total}`:'No records'}</span><div><button disabled={pagination.page<=1} onClick={()=>onStateChange({page:pagination.page-1})}>Previous</button><span> Page {pagination.page} / {Math.max(1,pagination.totalPages)} </span><button disabled={pagination.page>=pagination.totalPages} onClick={()=>onStateChange({page:pagination.page+1})}>Next</button></div></div>
  </section>;
}
