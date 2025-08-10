import React, {useState} from 'react'
import { Box, Grid, Paper, Typography, Button, TextField, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material'
import FormBuilder from '../shared/FormBuilder'
import { FormSchema } from '../types'
import { uid, saveFormSchema } from '../utils'

export default function CreateForm(){
  const [editingSchema, setEditingSchema] = useState<FormSchema>({
    id: uid('form_'),
    name: 'Untitled Form',
    createdAt: new Date().toISOString(),
    fields: []
  })

  const [saveOpen, setSaveOpen] = useState(false)
  const [formName, setFormName] = useState(editingSchema.name)

  const onSave = () => {
    const toSave = {...editingSchema, name: formName, createdAt: new Date().toISOString()}
    saveFormSchema(toSave)
    setSaveOpen(false)
    setEditingSchema({...toSave, id: uid('form_')})
    setFormName('Untitled Form')
    alert('Form schema saved to localStorage')
  }

  return (
    <Grid container spacing={2}>
      <Grid item xs={12} md={7}>
        <Paper sx={{p:2}}>
          <Typography variant="h6">Form Builder</Typography>
          <FormBuilder schema={editingSchema} onChange={setEditingSchema}/>
          <Box sx={{mt:2}}>
            <Button variant="contained" onClick={()=>setSaveOpen(true)}>Save Form</Button>
          </Box>
        </Paper>
      </Grid>
      <Grid item xs={12} md={5}>
        <Paper sx={{p:2}}>
          <Typography variant="h6">Live Preview</Typography>
          <Box sx={{mt:2}}>
            <iframe title="preview" style={{width:'100%',height:500,border:'none'}} src="/preview" />
            <Typography variant="caption">Open /preview to interact with the current builder in a new route (note: this iframe loads a fresh preview not connected to this builder instance).</Typography>
          </Box>
        </Paper>
      </Grid>

      <Dialog open={saveOpen} onClose={()=>setSaveOpen(false)}>
        <DialogTitle>Save Form</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Form name" value={formName} onChange={e=>setFormName(e.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={()=>setSaveOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={onSave}>Save</Button>
        </DialogActions>
      </Dialog>
    </Grid>
  )
}
