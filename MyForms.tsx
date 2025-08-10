import React, {useEffect, useState} from 'react'
import { loadAllForms } from '../utils'
import { List, ListItem, ListItemText, Paper, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'

export default function MyForms(){
  const [forms, setForms] = useState<any[]>([])
  const navigate = useNavigate()
  useEffect(()=> setForms(loadAllForms()), [])
  if(forms.length===0) return <Paper sx={{p:2}}><Typography>No saved forms yet. Create one.</Typography></Paper>

  return (
    <Paper sx={{p:2}}>
      <Typography variant="h6">Saved Forms</Typography>
      <List>
        {forms.map((f:any)=>(
          <ListItem button key={f.id} onClick={()=>navigate('/preview/'+f.id)}>
            <ListItemText primary={f.name} secondary={new Date(f.createdAt).toLocaleString()} />
          </ListItem>
        ))}
      </List>
    </Paper>
  )
}
