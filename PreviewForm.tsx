import React, {useEffect, useMemo, useState} from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Paper, Typography, Button } from '@mui/material'
import { loadAllForms, loadForm } from '../utils'
import FormRenderer from '../shared/FormRenderer'
import { FormSchema } from '../types'

export default function PreviewForm(){
  const { id } = useParams()
  const navigate = useNavigate()
  const [schema, setSchema] = useState<FormSchema | null>(null)

  useEffect(()=>{
    if(id){
      const f = loadForm(id)
      if(!f){ alert('Form not found'); navigate('/myforms') }
      else setSchema(f)
    } else {
      // If no id, allow preview of latest builder saved form (or a sample)
      const all = loadAllForms()
      setSchema(all[0] || null)
    }
  },[id])

  if(!schema) return <Paper sx={{p:2}}><Typography>No form selected. Save a form first.</Typography></Paper>

  return (
    <Paper sx={{p:2}}>
      <Typography variant="h5">{schema.name}</Typography>
      <Typography variant="caption">Created at: {new Date(schema.createdAt).toLocaleString()}</Typography>
      <FormRenderer schema={schema} />
      <Button sx={{mt:2}} onClick={()=>navigate('/myforms')}>Back</Button>
    </Paper>
  )
}
