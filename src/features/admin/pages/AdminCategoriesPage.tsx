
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

import type {
  CategoryDto,
  CreateCategoryRequest,
} from '../types/admin.types'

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

    setCatForm({
      name: '',
      slug: '',
      description: '',
      displayOrder: 0,
      isActive: true,
    })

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

  // Shared TextField styling
  const textFieldSx = {
    '& .MuiInputBase-root': {
      minHeight: 56,
      fontSize: '0.95rem',
      color: 'text.primary',
      backgroundColor: 'background.default',
      borderRadius: '10px',
    },
    '& .MuiInputBase-input': {
      py: 1.8,
    },
    '& .MuiInputLabel-root': {
      color: 'text.secondary',
      fontSize: '0.92rem',
    },
    '& .MuiInputLabel-root.Mui-focused': {
      color: 'primary.main',
    },
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: 'divider',
    },
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: 'text.secondary',
    },
    '& .Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: 'primary.main',
    },
    '& .MuiInputBase-input::placeholder': {
      color: 'text.secondary',
      opacity: 0.8,
    },
  }

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          mb: 3.5,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box>
          <Typography
            variant="h4"
            fontWeight={850}
            sx={{
              color: 'text.primary',
              letterSpacing: '-0.03em',
            }}
          >
            Taxonomy: Categories & Skills
          </Typography>

          <Typography
            sx={{
              color: 'text.secondary',
              fontSize: '0.92rem',
              mt: 0.5,
            }}
          >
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
            px: 2.2,
            py: 1,
            '&:hover': {
              bgcolor: 'primary.dark',
            },
          }}
        >
          Add Category
        </Button>
      </Box>

      {/* Categories */}
      {isLoading ? (
        <Box
          sx={{
            py: 8,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <CircularProgress color="primary" />
        </Box>
      ) : (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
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
                  '&:before': {
                    display: 'none',
                  },
                  overflow: 'hidden',
                }}
              >
                <AccordionSummary
                  expandIcon={
                    <ExpandMoreIcon sx={{ color: 'text.secondary' }} />
                  }
                  sx={{
                    px: 3,
                    py: 1,
                    minHeight: 76,
                    '& .MuiAccordionSummary-content': {
                      my: 1.5,
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      pr: 2,
                      flexWrap: 'wrap',
                      gap: 1.5,
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        flexWrap: 'wrap',
                      }}
                    >
                      <Typography
                        sx={{
                          fontWeight: 750,
                          fontSize: '1rem',
                          color: 'text.primary',
                        }}
                      >
                        {cat.name}
                      </Typography>

                      <Chip
                        label={cat.slug}
                        size="small"
                        sx={{
                          bgcolor: 'action.hover',
                          color: 'text.secondary',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                        }}
                      />

                      <Chip
                        label={cat.isActive ? 'Active' : 'Hidden'}
                        size="small"
                        sx={{
                          bgcolor: cat.isActive
                            ? 'success.light'
                            : 'error.light',
                          color: cat.isActive
                            ? 'success.dark'
                            : 'error.dark',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                        }}
                      />
                    </Box>

                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                      }}
                      onClick={e => e.stopPropagation()}
                    >
                      <Button
                        size="small"
                        onClick={() => handleOpenAddSkill(cat.id)}
                        startIcon={<AddIcon sx={{ fontSize: 14 }} />}
                        sx={{
                          color: 'primary.main',
                          fontSize: '0.8rem',
                          fontWeight: 650,
                          textTransform: 'none',
                        }}
                      >
                        Add Skill
                      </Button>

                      <IconButton
                        size="small"
                        onClick={() => handleOpenEditCat(cat)}
                        sx={{
                          color: 'text.secondary',
                          '&:hover': {
                            color: 'primary.main',
                            bgcolor: 'action.hover',
                          },
                        }}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>

                      <IconButton
                        size="small"
                        onClick={() => handleDeleteCat(cat.id)}
                        sx={{
                          color: 'error.main',
                          '&:hover': {
                            bgcolor: 'action.hover',
                          },
                        }}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                </AccordionSummary>

                <AccordionDetails
                  sx={{
                    px: 3,
                    pt: 2,
                    pb: 2.5,
                    borderTop: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  {cat.description && (
                    <Typography
                      sx={{
                        color: 'text.secondary',
                        fontSize: '0.88rem',
                        lineHeight: 1.7,
                        mb: 2,
                      }}
                    >
                      {cat.description}
                    </Typography>
                  )}

                  <Typography
                    sx={{
                      fontSize: '0.8rem',
                      fontWeight: 750,
                      color: 'text.secondary',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      mb: 1.5,
                    }}
                  >
                    Associated Skills & Tags ({cat.skills?.length || 0})
                  </Typography>

                  <Box
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 1,
                    }}
                  >
                    {cat.skills && cat.skills.length > 0 ? (
                      cat.skills.map(skill => (
                        <Chip
                          key={skill.id}
                          label={skill.name}
                          onDelete={() => handleDeleteSkill(skill.id)}
                          sx={{
                            bgcolor: 'action.hover',
                            color: 'text.primary',
                            border: '1px solid',
                            borderColor: 'divider',
                            fontWeight: 550,
                            '& .MuiChip-deleteIcon': {
                              color: 'text.secondary',
                              '&:hover': {
                                color: 'error.main',
                              },
                            },
                          }}
                        />
                      ))
                    ) : (
                      <Typography
                        sx={{
                          color: 'text.secondary',
                          fontSize: '0.85rem',
                        }}
                      >
                        No skills attached yet. Click "+ Add Skill" to define taggable capabilities.
                      </Typography>
                    )}
                  </Box>
                </AccordionDetails>
              </Accordion>
            ))
          ) : (
            <Box
              sx={{
                p: 6,
                textAlign: 'center',
                bgcolor: 'background.paper',
                borderRadius: '16px',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography sx={{ color: 'text.secondary' }}>
                No categories created yet.
              </Typography>
            </Box>
          )}
        </Box>
      )}

      {/* Category Create/Edit Dialog */}
      <Dialog
        open={openCatModal}
        onClose={() => setOpenCatModal(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            width: '100%',
            minHeight: 560,
            backgroundColor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '18px',
            color: 'text.primary',
            boxShadow: 24,
          },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 3.5,
            pt: 3,
            pb: 2,
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Box>
            <Typography
              variant="h5"
              fontWeight={800}
              sx={{
                color: 'text.primary',
                fontSize: '1.35rem',
              }}
            >
              {editingCatId ? 'Edit Category' : 'Create Category'}
            </Typography>

            <Typography
              sx={{
                color: 'text.secondary',
                fontSize: '0.88rem',
                mt: 0.5,
              }}
            >
              Manage category information and visibility.
            </Typography>
          </Box>

          <IconButton
            onClick={() => setOpenCatModal(false)}
            sx={{
              color: 'text.secondary',
              bgcolor: 'action.hover',
              '&:hover': {
                color: 'text.primary',
                bgcolor: 'action.selected',
              },
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent
          sx={{
            px: 3.5,
            pt: '28px !important',
            pb: 3,
            display: 'flex',
            flexDirection: 'column',
            gap: 2.5,
          }}
        >
          <TextField
            label="Category Name"
            fullWidth
            required
            autoFocus
            value={catForm.name}
            onChange={e =>
              setCatForm(c => ({ ...c, name: e.target.value }))
            }
            sx={textFieldSx}
          />

          <TextField
            label="Slug (URL identifier)"
            fullWidth
            placeholder="e.g. software-development"
            value={catForm.slug}
            onChange={e =>
              setCatForm(c => ({ ...c, slug: e.target.value }))
            }
            sx={textFieldSx}
          />

          <TextField
            label="Description"
            multiline
            rows={3}
            fullWidth
            value={catForm.description}
            onChange={e =>
              setCatForm(c => ({ ...c, description: e.target.value }))
            }
            sx={{
              ...textFieldSx,
              '& .MuiInputBase-root': {
                ...textFieldSx['& .MuiInputBase-root'],
                minHeight: 100,
                alignItems: 'flex-start',
              },
              '& .MuiInputBase-input': {
                py: 1.5,
                lineHeight: 1.6,
              },
            }}
          />

          <TextField
            label="Display Order"
            type="number"
            fullWidth
            value={catForm.displayOrder}
            onChange={e =>
              setCatForm(c => ({
                ...c,
                displayOrder: parseInt(e.target.value) || 0,
              }))
            }
            sx={textFieldSx}
          />

          <FormControlLabel
            sx={{
              mt: 0.5,
              ml: 0,
              '& .MuiFormControlLabel-label': {
                color: 'text.primary',
              },
            }}
            control={
              <Switch
                checked={catForm.isActive}
                onChange={e =>
                  setCatForm(c => ({
                    ...c,
                    isActive: e.target.checked,
                  }))
                }
                color="primary"
              />
            }
            label={
              <Typography
                sx={{
                  color: 'text.primary',
                  fontSize: '0.92rem',
                  fontWeight: 550,
                }}
              >
                Visible in marketplace
              </Typography>
            }
          />
        </DialogContent>

        <DialogActions
          sx={{
            px: 3.5,
            py: 2.5,
            borderTop: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Button
            onClick={() => setOpenCatModal(false)}
            sx={{
              color: 'text.secondary',
              fontWeight: 650,
              px: 2,
            }}
          >
            Cancel
          </Button>

          <Button
            onClick={handleSaveCat}
            variant="contained"
            color="primary"
            disabled={!catForm.name.trim()}
            sx={{
              fontWeight: 750,
              px: 3,
              py: 1,
              borderRadius: '9px',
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
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '18px',
            color: 'text.primary',
          },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 3,
            py: 2.5,
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography
            variant="h6"
            fontWeight={800}
            sx={{ color: 'text.primary' }}
          >
            Add Skill to Category
          </Typography>

          <IconButton
            onClick={() => setOpenSkillModal(false)}
            sx={{
              color: 'text.secondary',
              '&:hover': {
                bgcolor: 'action.hover',
              },
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ px: 3, pt: '28px !important', pb: 3 }}>
          <TextField
            label="Skill Name"
            placeholder="e.g. React.js, UI/UX Design, Docker..."
            fullWidth
            required
            autoFocus
            value={skillName}
            onChange={e => setSkillName(e.target.value)}
            sx={textFieldSx}
          />
        </DialogContent>

        <DialogActions
          sx={{
            px: 3,
            py: 2.5,
            borderTop: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Button
            onClick={() => setOpenSkillModal(false)}
            sx={{
              color: 'text.secondary',
              fontWeight: 650,
            }}
          >
            Cancel
          </Button>

          <Button
            onClick={handleSaveSkill}
            variant="contained"
            color="primary"
            disabled={!skillName.trim()}
            sx={{
              fontWeight: 750,
              px: 3,
              py: 1,
              borderRadius: '9px',
            }}
          >
            Add Skill
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
