import React from 'react'
import { Box, Button, Divider, IconButton, List, ListItem, ListItemText, Stack, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import { FieldSchema, FormSchema } from '../types'
import { uid } from '../utils'
import FieldEditor from './FieldEditor'

const TYPE_OPTIONS = ['text','number','textarea','select','radio','checkbox','date'] as const

export default function FormBuilder({schema, onChange}:{schema: FormSchema, onChange:(s:FormSchema)=>void}){
  const addField = (type: FieldSchema['type'])=>{
    const f: FieldSchema = {
      id: uid('f_'),
      type,
      label: `${type} field`,
      required: false,
      defaultValue: '',
      options: type==='select'||type==='radio'||type==='checkbox' ? ['Option 1','Option 2'] : undefined,
      validation: {},
      derived: null
    }
    onChange({...schema, fields:[...schema.fields, f]})
  }

  const updateField = (id:string, patch:Partial<FieldSchema>)=>{
    onChange({...schema, fields: schema.fields.map(f=> f.id===id? {...f, ...patch}:f)})
  }

  const removeField = (id:string)=>{
    onChange({...schema, fields: schema.fields.filter(f=>f.id!==id)})
  }

  const reorder = (from:number, to:number)=>{
    const arr = [...schema.fields]
    const [item] = arr.splice(from,1)
    arr.splice(to,0,item)
    onChange({...schema, fields:arr})
  }

  return (
    <Box>
      <Stack direction="row" spacing={1} sx={{mb:2}}>
        {TYPE_OPTIONS.map(t=>(
          <Button key={t} startIcon={<AddIcon/>} onClick={()=>addField(t as any)}>{t}</Button>
        ))}
      </Stack>
      <Divider/>
      <List>
        {schema.fields.map((f, idx)=>(
          <ListItem key={f.id} sx={{alignItems:'flex-start'}}>
            <ListItemText primary={f.label} secondary={f.type}/>
            <Stack direction="row" spacing={1}>
              <Button onClick={()=>reorder(idx, Math.max(0, idx-1))}>↑</Button>
              <Button onClick={()=>reorder(idx, Math.min(schema.fields.length-1, idx+1))}>↓</Button>
              <IconButton onClick={()=>removeField(f.id)}><DeleteIcon/></IconButton>
            </Stack>
            <Box sx={{width:'100%',mt:1}}>
              <FieldEditor field={f} onChange={(p)=>updateField(f.id,p)} allFields={schema.fields}/>
            </Box>
          </ListItem>
        ))}
      </List>
    </Box>
  )
}
