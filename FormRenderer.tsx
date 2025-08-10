import React, { useEffect, useMemo, useState } from 'react'
import { Box, TextField, MenuItem, FormControlLabel, Checkbox, RadioGroup, Radio, Button, Typography } from '@mui/material'
import { FormSchema, FieldSchema } from '../types'

function evaluateDerived(expr: string, parents: Record<string, any>) {
  try {
    // create function with parent ids as args
    const keys = Object.keys(parents)
    const vals = Object.values(parents)
    // eslint-disable-next-line no-new-func
    const fn = new Function(...keys, `return (${expr});`)
    return fn(...vals)
  } catch (e) {
    return ''
  }
}

export default function FormRenderer({schema}:{schema:FormSchema}){
  const initial = useMemo(()=> {
    const obj: Record<string, any> = {}
    schema.fields.forEach(f=> obj[f.id] = f.defaultValue ?? '')
    return obj
  },[schema])

  const [values, setValues] = useState<Record<string, any>>(initial)
  const [errors, setErrors] = useState<Record<string,string>>({})

  useEffect(()=>{
    // recompute derived fields
    schema.fields.forEach(f=>{
      if(f.derived){
        const parents: Record<string, any> = {}
        f.derived.parents.forEach(pid=>{
          parents[pid] = values[pid]
        })
        const v = evaluateDerived(f.derived.expression, parents)
        setValues(prev=> ({...prev, [f.id]: v}))
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[values, schema.fields])

  function validateField(f:FieldSchema, v:any){
    const errs:string[] = []
    if(f.required && (v===undefined || v===null || String(v).trim()==='')) errs.push('Required')
    const val = f.validation
    if(val?.notEmpty && String(v).trim()==='') errs.push('Should not be empty')
    if(val?.minLength && String(v).length < val.minLength) errs.push(`Min length ${val.minLength}`)
    if(val?.maxLength && String(v).length > val.maxLength) errs.push(`Max length ${val.maxLength}`)
    if(val?.email){
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if(!re.test(String(v))) errs.push('Invalid email')
    }
    if(val?.passwordRule){
      if(!(String(v).length>=8 && /\d/.test(String(v)))) errs.push('Password must be >=8 chars and contain a number')
    }
    return errs.join('; ')
  }

  const onChange = (id:string, v:any) => {
    setValues(prev=> ({...prev, [id]: v}))
    const f = schema.fields.find(ff=>ff.id===id)
    if(f){
      const err = validateField(f, v)
      setErrors(prev=> ({...prev, [id]: err}))
    }
  }

  const onSubmit = () => {
    const newErrors: Record<string,string> = {}
    schema.fields.forEach(f=>{
      const err = validateField(f, values[f.id])
      if(err) newErrors[f.id] = err
    })
    setErrors(newErrors)
    if(Object.keys(newErrors).length===0){
      alert('Form submitted (values not persisted). Check console for values.')
      console.log('Submitted values', values)
    } else {
      alert('Fix validation errors.')
    }
  }

  return (
    <Box sx={{mt:2}}>
      {schema.fields.map(f=>{
        if(f.type==='text' || f.type==='number' || f.type==='date'){
          return <Box key={f.id} sx={{mb:2}}>
            <TextField
              fullWidth
              label={f.label}
              type={f.type==='number'?'number': f.type==='date'?'date':'text'}
              value={values[f.id] ?? ''}
              onChange={e=>onChange(f.id, e.target.value)}
              helperText={errors[f.id]}
              error={!!errors[f.id]}
              InputProps={{ readOnly: !!f.derived }}
            />
          </Box>
        }
        if(f.type==='textarea'){
          return <Box key={f.id} sx={{mb:2}}>
            <TextField fullWidth multiline rows={4} label={f.label} value={values[f.id] ?? ''} onChange={e=>onChange(f.id,e.target.value)} helperText={errors[f.id]} error={!!errors[f.id]} InputProps={{ readOnly: !!f.derived }}/>
          </Box>
        }
        if(f.type==='select'){
          return <Box key={f.id} sx={{mb:2}}>
            <TextField select fullWidth label={f.label} value={values[f.id] ?? ''} onChange={e=>onChange(f.id,e.target.value)} helperText={errors[f.id]} error={!!errors[f.id]} InputProps={{ readOnly: !!f.derived }}>
              {(f.options||[]).map((op,i)=><MenuItem key={i} value={op}>{op}</MenuItem>)}
            </TextField>
          </Box>
        }
        if(f.type==='radio'){
          return <Box key={f.id} sx={{mb:2}}>
            <Typography>{f.label}</Typography>
            <RadioGroup value={values[f.id]??''} onChange={e=>onChange(f.id,e.target.value)}>
              {(f.options||[]).map((op,i)=><FormControlLabel key={i} value={op} control={<Radio/>} label={op}/>)}
            </RadioGroup>
            {errors[f.id] && <Typography color="error">{errors[f.id]}</Typography>}
          </Box>
        }
        if(f.type==='checkbox'){
          return <Box key={f.id} sx={{mb:2}}>
            <Typography>{f.label}</Typography>
            {(f.options||[]).map((op,i)=>(
              <FormControlLabel key={i} control={<Checkbox checked={Array.isArray(values[f.id])? values[f.id].includes(op): false} onChange={e=>{
                const cur = Array.isArray(values[f.id])? values[f.id]: []
                const next = e.target.checked? [...cur, op]: cur.filter((x:any)=>x!==op)
                onChange(f.id, next)
              }} />} label={op}/>
            ))}
            {errors[f.id] && <Typography color="error">{errors[f.id]}</Typography>}
          </Box>
        }
        return null
      })}
      <Button variant="contained" onClick={onSubmit}>Submit</Button>
    </Box>
  )
}
