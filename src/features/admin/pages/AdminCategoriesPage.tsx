import { useState } from 'react'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Switch,
  TextField,
  Typography,
} from '@mui/material'

import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import AddIcon from '@mui/icons-material/Add'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import CloseIcon from '@mui/icons-material/Close'

import {
  useAdminCategories,
  useCreateCategory,
  useCreateSkill,
  useDeleteCategory,
  useDeleteSkill,
  useUpdateCategory,
} from '../hooks/useAdmin'
import type { CategoryDto, CreateCategoryRequest } from '../types/admin.types'

export function AdminCategoriesPage() {
  const { data: categories, isLoading, refetch } = useAdminCategories()

  // Category Modal
  const [openCatModal, setOpenCatModal] = useState(false)
  const [editingCatId, setEditingCatId] = useState<string | null>(null)
  const [catForm, setCatForm] = useState<CreateCategoryRequest>({
    name: '',
    slug: '',
    description: '',
    displayOrder: 0,
    isActive: true,
  })

  // Skill Modal
  const [openSkillModal, setOpenSkillModal] = useState(false)
  const [targetCatId, setTargetCatId] = useState<string>('')
  const [skillName, setSkillName] = useState('')

  const createCatMutation = useCreateCategory()
  const updateCatMutation = useUpdateCategory()
  const deleteCatMutation = useDeleteCategory()
  const createSkillMutation = useCreateSkill()
  const deleteSkillMutation = useDeleteSkill()

  const handleOpenNewCat = () => {
    setEditingCatId(null)
    setCatForm({ name: '', slug: '', description: '', displayOrder: 0, isActive: true })
    setOpenCatModal(true)
  }

  const handleOpenEditCat = (cat: CategoryDto) => {
    setEditingCatId(cat.id)
    setCatForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || '',
      displayOrder: cat.displayOrder,
      isActive: cat.isActive,
      parentCategoryId: cat.parentCategoryId,
    })
    setOpenCatModal(true)
  }

  const handleSaveCat = async () => {
    if (!catForm.name.trim()) return

    if (editingCatId) {
      await updateCatMutation.mutateAsync({
        id: editingCatId,
        request: catForm,
      })
    } else {
      await createCatMutation.mutateAsync(catForm)
    }

    setOpenCatModal(false)
    refetch()
  }

  const handleDeleteCat = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      await deleteCatMutation.mutateAsync(id)
      refetch()
    }
  }

  const handleOpenAddSkill = (catId: string) => {
    setTargetCatId(catId)
    setSkillName('')
    setOpenSkillModal(true)
  }

  const handleSaveSkill = async () => {
    if (!skillName.trim() || !targetCatId) return

    await createSkillMutation.mutateAsync({
      name: skillName.trim(),
      categoryId: targetCatId,
    })

    setOpenSkillModal(false)
    refetch()
  }

  const handleDeleteSkill = async (skillId: string) => {
    await deleteSkillMutation.mutateAsync(skillId)
    refetch()
  }

  return (
    <Box>
      <Box sx={{ mb: 3.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={850} sx={{ color: 'text.primary', letterSpacing: '-0.03em' }}>
            Taxonomy: Categories & Skills
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.92rem', mt: 0.5 }}>
            Configure marketplace service categories, specializations, and professional tags.
          </Typography>
        </Box>

        <Button
          variant="contained"
          onClick={handleOpenNewCat}
          startIcon={<AddIcon />}
          sx={{
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            fontWeight: 750,
            borderRadius: '10px',
            '&:hover': { bgcolor: 'var(--accent-brand-hover)' },
          }}
        >
          Add Category
        </Button>
      </Box>

      {isLoading ? (
        <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress sx={{ color: 'var(--accent-brand)' }} />
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {categories && categories.length > 0 ? (
            categories.map(cat => (
              <Accordion
                key={cat.id}
                sx={{
                  bgcolor: 'background.paper',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '14px !important',
                  color: 'text.primary',
                  boxShadow: 'var(--card-shadow)',
                  '&:before': { display: 'none' },
                  overflow: 'hidden',
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon sx={{ color: 'text.secondary' }} />}
                  sx={{ px: 3, py: 1 }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', pr: 2, flexWrap: 'wrap', gap: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Typography sx={{ fontWeight: 750, fontSize: '1rem', color: 'text.primary' }}>
                        {cat.name}
                      </Typography>
                      <Chip
                        label={cat.slug}
                        size="small"
                        sx={{ bgcolor: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-secondary)', fontSize: '0.72rem' }}
                      />
                      <Chip
                        label={cat.isActive ? 'Active' : 'Hidden'}
                        size="small"
                        sx={{
                          bgcolor: cat.isActive ? 'rgba(155, 140, 255, 0.12)' : 'rgba(251, 113, 133, 0.12)',
                          color: cat.isActive ? 'var(--accent-brand)' : '#F27F9A',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                        }}
                      />
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }} onClick={e => e.stopPropagation()}>
                      <Button
                        size="small"
                        onClick={() => handleOpenAddSkill(cat.id)}
                        startIcon={<AddIcon sx={{ fontSize: 14 }} />}
                        sx={{ color: 'var(--accent-brand)', fontSize: '0.76rem', textTransform: 'none' }}
                      >
                        Add Skill
                      </Button>
                      <IconButton size="small" onClick={() => handleOpenEditCat(cat)} sx={{ color: 'var(--text-secondary)' }}>
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => handleDeleteCat(cat.id)} sx={{ color: '#F27F9A' }}>
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                </AccordionSummary>

                <AccordionDetails sx={{ px: 3, pt: 0, pb: 2.5, borderTop: '1px solid var(--border-app)' }}>
                  {cat.description && (
                    <Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.84rem', mb: 2 }}>
                      {cat.description}
                    </Typography>
                  )}

                  <Typography sx={{ fontSize: '0.8rem', fontWeight: 750, color: '#687364', textTransform: 'uppercase', letterSpacing: '0.05em', mb: 1 }}>
                    Associated Skills & Tags ({cat.skills?.length || 0})
                  </Typography>

                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {cat.skills && cat.skills.length > 0 ? (
                      cat.skills.map(skill => (
                        <Chip
                          key={skill.id}
                          label={skill.name}
                          onDelete={() => handleDeleteSkill(skill.id)}
                          sx={{
                            bgcolor: 'var(--bg-panel)',
                            color: 'var(--text-secondary)',
                            border: '1px solid var(--border-strong)',
                            '& .MuiChip-deleteIcon': { color: 'var(--text-secondary)', '&:hover': { color: '#F27F9A' } },
                          }}
                        />
                      ))
                    ) : (
                      <Typography sx={{ color: '#8491AA', fontSize: '0.82rem' }}>
                        No skills attached yet. Click "+ Add Skill" to define taggable capabilities.
                      </Typography>
                    )}
                  </Box>
                </AccordionDetails>
              </Accordion>
            ))
          ) : (
            <Box sx={{ p: 6, textAlign: 'center', bgcolor: 'var(--bg-panel)', borderRadius: '16px', border: '1px solid var(--border-app)' }}>
              <Typography sx={{ color: '#8491AA' }}>No categories created yet.</Typography>
            </Box>
          )}
        </Box>
      )}

      {/* Category Create/Edit Dialog */}
      <Dialog
        open={openCatModal}
        onClose={() => setOpenCatModal(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: 'var(--bg-panel)',
            border: '1px solid var(--border-strong)',
            borderRadius: '16px',
            color: 'var(--text-primary)',
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
          <Typography variant="h6" fontWeight={750}>
            {editingCatId ? 'Edit Category' : 'Create Category'}
          </Typography>
          <IconButton onClick={() => setOpenCatModal(false)} size="small" sx={{ color: 'var(--text-secondary)' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="Category Name"
            fullWidth
            required
            value={catForm.name}
            onChange={e => setCatForm(c => ({ ...c, name: e.target.value }))}
          />

          <TextField
            label="Slug (URL identifier)"
            fullWidth
            placeholder="e.g. software-development"
            value={catForm.slug}
            onChange={e => setCatForm(c => ({ ...c, slug: e.target.value }))}
          />

          <TextField
            label="Description"
            multiline
            rows={2}
            fullWidth
            value={catForm.description}
            onChange={e => setCatForm(c => ({ ...c, description: e.target.value }))}
          />

          <TextField
            label="Display Order"
            type="number"
            fullWidth
            value={catForm.displayOrder}
            onChange={e => setCatForm(c => ({ ...c, displayOrder: parseInt(e.target.value) || 0 }))}
          />

          <FormControlLabel
            control={
              <Switch
                checked={catForm.isActive}
                onChange={e => setCatForm(c => ({ ...c, isActive: e.target.checked }))}
                sx={{
                  '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--accent-brand)' },
                  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: 'var(--accent-brand)' },
                }}
              />
            }
            label={<Typography sx={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Visible in marketplace</Typography>}
          />
        </DialogContent>

        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button onClick={() => setOpenCatModal(false)} sx={{ color: 'var(--text-secondary)' }}>
            Cancel
          </Button>
          <Button
            onClick={handleSaveCat}
            variant="contained"
            disabled={!catForm.name.trim()}
            sx={{
              bgcolor: 'var(--accent-brand)',
              color: 'var(--accent-brand-contrast)',
              fontWeight: 750,
              '&:hover': { bgcolor: 'var(--accent-brand-hover)' },
            }}
          >
            Save Category
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Skill Dialog */}
      <Dialog
        open={openSkillModal}
        onClose={() => setOpenSkillModal(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: 'var(--bg-panel)',
            border: '1px solid var(--border-strong)',
            borderRadius: '16px',
            color: 'var(--text-primary)',
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
          <Typography variant="h6" fontWeight={750}>
            Add Skill to Category
          </Typography>
          <IconButton onClick={() => setOpenSkillModal(false)} size="small" sx={{ color: 'var(--text-secondary)' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 2 }}>
          <TextField
            label="Skill Name"
            placeholder="e.g. React.js, UI/UX Design, Docker..."
            fullWidth
            required
            autoFocus
            value={skillName}
            onChange={e => setSkillName(e.target.value)}
          />
        </DialogContent>

        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button onClick={() => setOpenSkillModal(false)} sx={{ color: 'var(--text-secondary)' }}>
            Cancel
          </Button>
          <Button
            onClick={handleSaveSkill}
            variant="contained"
            disabled={!skillName.trim()}
            sx={{
              bgcolor: 'var(--accent-brand)',
              color: 'var(--accent-brand-contrast)',
              fontWeight: 750,
              '&:hover': { bgcolor: 'var(--accent-brand-hover)' },
            }}
          >
            Add Skill
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
