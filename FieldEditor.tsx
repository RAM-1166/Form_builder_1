import React, {useState} from 'react'
import { Box, TextField, Switch, FormControlLabel, Stack, Button, Chip } from '@mui/material'
import { FieldSchema } from '../types'

export default function FieldEditor({field, onChange, allFields}:{field:FieldSchema, onChange:(p:Partial<FieldSchema>)=>void, allFields:FieldSchema[]}) {
  const [expr, setExpr] = useState(field.derived?.expression || '')
  const toggleDerived = (v:boolean) => {
    if(!v) onChange({derived:null})
    else onChange({derived:{parents:[], expression:''}})
  }

  return (
    <Box sx={{p:1, border:'1px dashed #ddd', mt:1}}>
      <Stack spacing={1}>
        <TextField label="Label" value={field.label} onChange={e=>onChange({label:e.target.value})} />
        <FormControlLabel control={<Switch checked={field.required||false} onChange={e=>onChange({required:e.target.checked})}/>} label="Required"/>
        <TextField label="Default value" value={field.defaultValue||''} onChange={e=>onChange({defaultValue:e.target.value})} />
        <Stack direction="row" spacing={1}>
          <TextField type="number" label="Min length" value={field.validation?.minLength??''} onChange={e=>onChange({validation:{...field.validation, minLength: e.target.value? Number(e.target.value): null}})} />
          <TextField type="number" label="Max length" value={field.validation?.maxLength??''} onChange={e=>onChange({validation:{...field.validation, maxLength: e.target.value? Number(e.target.value): null}})} />
        </Stack>
        <FormControlLabel control={<Switch checked={field.validation?.email||false} onChange={e=>onChange({validation:{...field.validation, email:e.target.checked}})}/>} label="Email format"/>
        <FormControlLabel control={<Switch checked={field.validation?.passwordRule||false} onChange={e=>onChange({validation:{...field.validation, passwordRule:e.target.checked}})}/>} label="Password rule (min 8 chars & number)"/>
        {(field.type==='select'||field.type==='radio'||field.type==='checkbox') && (
          <Box>
            <Stack direction="row" spacing={1} sx={{mt:1}}>
              {(field.options||[]).map((op,idx)=>(
                <Chip key={idx} label={op} onDelete={()=> onChange({options: field.options?.filter((_,i)=>i!==idx)})}/>
              ))}
            </Stack>
            <Stack direction="row" spacing={1} sx={{mt:1}}>
              <TextField size="small" placeholder="new option" onKeyDown={e=>{ if(e.key==='Enter'){ const v=(e.target as HTMLInputElement).value; onChange({options:[...(field.options||[]), v]}); (e.target as HTMLInputElement).value=''; }}}/>
              <Button onClick={()=>{}}>Add</Button>
            </Stack>
          </Box>
        )}

        <Stack direction="row" spacing={1} alignItems="center">
          <FormControlLabel control={<Switch checked={!!field.derived} onChange={e=>toggleDerived(e.target.checked)}/>} label="Derived Field"/>
        </Stack>

        {field.derived && (
          <Box>
            <TextField
              label="Parents (select by comma-separated labels)"
              value={field.derived.parents.map(p=>{
                const found = allFields.find(f=>f.id===p)
                return found? found.label : p
              }).join(', ')}
              onChange={e=>{
                const names = e.target.value.split(',').map(s=>s.trim()).filter(Boolean)
                const ids = names.map(n=>{
                  const found = allFields.find(f=>f.label===n)
                  return found? found.id : n
                })
                onChange({derived:{...field.derived!, parents: ids, expression: field.derived.expression}})
              }}
            />
            <TextField label="Expression (JS). Use parent field ids as variables." value={field.derived.expression} onChange={e=>onChange({derived:{...field.derived!, expression: e.target.value}})} helperText={'Example: new Date().getFullYear() - new Date(dob).getFullYear()'} />
          </Box>
        )}
      </Stack>
    </Box>
  )
}
