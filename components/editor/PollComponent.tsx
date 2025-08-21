"use client"

import { useEffect, useState, useRef } from "react"
import { Node as TiptapNode } from "@tiptap/core"
import { NodeViewWrapper, type NodeViewProps, ReactNodeViewRenderer } from "@tiptap/react"
import { Settings, Trash2, BarChart3, Save, X } from "lucide-react"

export const PollComponent = ({ node, updateAttributes, deleteNode }: NodeViewProps) => {
  const [isEditing, setIsEditing] = useState(!node.attrs.question && !node.attrs.hasBeenSaved)
  const [question, setQuestion] = useState(node.attrs.question || "")
  const [options, setOptions] = useState<string[]>(node.attrs.options || ["", ""])
  const [votes, setVotes] = useState<Record<number, number>>(node.attrs.votes || {})
  const [userVote, setUserVote] = useState<number | null>(null)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

  const pollRef = useRef<HTMLDivElement>(null)

  // Sincronizar estado con atributos del nodo
  useEffect(() => {
    setQuestion(node.attrs.question || "")
    setOptions(node.attrs.options || ["", ""])
    setVotes(node.attrs.votes || {})
  }, [node.attrs])

  // Auto-guardar cambios mientras se edita
  useEffect(() => {
    if (isEditing && (question || options.some(opt => opt.trim()))) {
      setHasUnsavedChanges(true)
      const timeoutId = setTimeout(() => {
        const validOptions = options.filter(opt => opt.trim() !== "")
        if (question.trim() || validOptions.length > 0) {
          updateAttributes({ 
            question: question.trim(), 
            options: validOptions.length > 0 ? validOptions : ["", ""],
            votes,
            hasBeenSaved: true
          })
          setHasUnsavedChanges(false)
        }
      }, 1000) // Auto-guardar después de 1 segundo de inactividad
      
      return () => clearTimeout(timeoutId)
    }
  }, [question, options, votes, isEditing, updateAttributes])

  // Validaciones
  const hasValidQuestion = question.trim().length > 0
  const validOptions = options.filter(opt => opt.trim() !== "")
  const hasValidOptions = validOptions.length >= 2
  const canSave = hasValidQuestion && hasValidOptions

  const handleSave = () => {
    const validOptions = options.filter(opt => opt.trim() !== "")
    const finalQuestion = question.trim() || "¿Cuál es tu pregunta?"
    const finalOptions = validOptions.length >= 2 ? validOptions : ["Opción 1", "Opción 2"]
    
    updateAttributes({ 
      question: finalQuestion, 
      options: finalOptions, 
      votes,
      hasBeenSaved: true
    })
    setQuestion(finalQuestion)
    setOptions(finalOptions)
    setIsEditing(false)
    setHasUnsavedChanges(false)
  }

  const handleCancel = () => {
    if (node.attrs.hasBeenSaved) {
      // Si ya fue guardado previamente, restaurar valores anteriores
      setQuestion(node.attrs.question || "")
      setOptions(node.attrs.options || ["", ""])
      setIsEditing(false)
      setHasUnsavedChanges(false)
    } else {
      // Si nunca fue guardado, crear encuesta por defecto
      const defaultQuestion = "¿Cuál es tu pregunta?"
      const defaultOptions = ["Opción 1", "Opción 2"]
      updateAttributes({ 
        question: defaultQuestion, 
        options: defaultOptions, 
        votes: {},
        hasBeenSaved: true
      })
      setQuestion(defaultQuestion)
      setOptions(defaultOptions)
      setIsEditing(false)
      setHasUnsavedChanges(false)
    }
  }

  const addOption = () => {
    setOptions([...options, ""])
    setHasUnsavedChanges(true)
  }

  const removeOption = (index: number) => {
    if (options.length > 2) {
      const newOptions = options.filter((_, i) => i !== index)
      setOptions(newOptions)
      setHasUnsavedChanges(true)
    }
  }

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options]
    newOptions[index] = value
    setOptions(newOptions)
    setHasUnsavedChanges(true)
  }

  const updateQuestionValue = (value: string) => {
    setQuestion(value)
    setHasUnsavedChanges(true)
  }

  const handleVote = (optionIndex: number) => {
    if (userVote !== null && userVote !== optionIndex) {
      // Remover voto anterior
      const newVotes = { ...votes }
      newVotes[userVote] = Math.max(0, (newVotes[userVote] || 0) - 1)
      newVotes[optionIndex] = (newVotes[optionIndex] || 0) + 1
      setVotes(newVotes)
      updateAttributes({ votes: newVotes })
    } else if (userVote === null) {
      // Nuevo voto
      const newVotes = { ...votes }
      newVotes[optionIndex] = (newVotes[optionIndex] || 0) + 1
      setVotes(newVotes)
      updateAttributes({ votes: newVotes })
    }
    setUserVote(optionIndex)
  }



  const totalVotes = Object.values(votes).reduce((sum, count) => sum + count, 0)
  
  return (
    <NodeViewWrapper 
      className="poll-container"
      data-drag-handle
    >
      <div
        ref={pollRef}
        className={`poll-card ${isEditing ? "editing" : ""}`}
      >
        <div className="poll-header">
          <div className="poll-title">
            <div className="poll-title-left">
              <BarChart3 />
              <span className="poll-title-text">Encuesta</span>
              {hasUnsavedChanges && (
                <div className="poll-badge unsaved">
                  Cambios sin guardar
                </div>
              )}
            </div>
            <div className="poll-actions">
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="poll-btn edit"
                title="Editar encuesta"
              >
                <Settings />
              </button>
              <button
                onClick={deleteNode}
                className="poll-btn delete"
                title="Eliminar encuesta"
              >
                <Trash2 />
              </button>
            </div>
          </div>
        </div>

        <div className="poll-content">
            {isEditing ? (
              <div className="poll-form">
                <div className="poll-form-group">
                  <label className="poll-form-label">Pregunta</label>
                  <textarea
                    value={question}
                    onChange={(e) => updateQuestionValue(e.target.value)}
                    placeholder="¿Cuál es tu pregunta?"
                    className="poll-form-input"
                    rows={2}
                  />
                </div>
                
                <div className="poll-form-group">
                  <label className="poll-form-label">
                    Opciones ({options.filter(opt => opt.trim()).length}/6)
                  </label>
                  <div className="space-y-2">
                    {options.map((option, index) => (
                      <div key={index} className="poll-form-option">
                        <div className="poll-form-option-number">
                          {index + 1}
                        </div>
                        <input
                          value={option}
                          onChange={(e) => updateOption(index, e.target.value)}
                          placeholder={`Opción ${index + 1}`}
                          className="poll-form-input"
                          style={{ flex: 1 }}
                        />
                        {options.length > 2 && (
                          <button
                            onClick={() => removeOption(index)}
                            className="poll-btn delete"
                            style={{ width: '2.5rem', height: '2.5rem' }}
                          >
                            <Trash2 />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={addOption}
                    className="poll-form-btn secondary"
                    disabled={options.length >= 6}
                    style={{ marginTop: '0.75rem' }}
                  >
                    + Agregar opción
                  </button>
                </div>

                <div className="poll-form-actions">
                  <button 
                    onClick={handleSave} 
                    className="poll-form-btn primary"
                    disabled={!canSave}
                  >
                    <Save />
                    Guardar
                  </button>
                  <button 
                    onClick={handleCancel} 
                    className="poll-form-btn secondary"
                  >
                    <X />
                    Cancelar
                  </button>
                </div>

                {/* Mensajes de validación */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {!hasValidQuestion && (
                    <div style={{ fontSize: '0.75rem', color: '#d97706', background: '#fef3c7', padding: '0.5rem', borderRadius: '0.375rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      ⚠️ La pregunta es requerida
                    </div>
                  )}
                  {!hasValidOptions && (
                    <div style={{ fontSize: '0.75rem', color: '#d97706', background: '#fef3c7', padding: '0.5rem', borderRadius: '0.375rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      ⚠️ Se necesitan al menos 2 opciones válidas
                    </div>
                  )}
                  {canSave && (
                    <div style={{ fontSize: '0.75rem', color: '#059669', background: '#d1fae5', padding: '0.5rem', borderRadius: '0.375rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      ✅ Los cambios se guardan automáticamente mientras escribes
                    </div>
                  )}
                  <div style={{ fontSize: '0.75rem', color: '#2563eb', background: '#dbeafe', padding: '0.5rem', borderRadius: '0.375rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    💡 Usa el asa de arrastre (⋮⋮) que aparece al pasar el mouse para reordenar
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <h3 className="poll-question">
                  {question || "¿Cuál es tu pregunta?"}
                </h3>
                
                {(!question || question === "¿Cuál es tu pregunta?") && (
                  <div style={{ fontSize: '0.875rem', color: '#2563eb', background: '#dbeafe', padding: '0.5rem', borderRadius: '0.375rem', fontStyle: 'italic', marginBottom: '1rem' }}>
                    👆 Haz clic en el icono de configuración para personalizar esta encuesta
                  </div>
                )}
                
                <div className="poll-options">
                  {options.filter(opt => opt.trim() !== "").map((option, index) => {
                    const voteCount = votes[index] || 0
                    const percentage = totalVotes > 0 ? (voteCount / totalVotes) * 100 : 0
                    const isVoted = userVote === index
                    
                    return (
                      <button
                        key={index}
                        onClick={() => handleVote(index)}
                        className={`poll-option ${isVoted ? 'voted' : ''}`}
                      >
                        <div className="poll-option-content">
                          <div className="poll-option-left">
                            <div className="poll-option-number">
                              {index + 1}
                            </div>
                            <span className="poll-option-text">{option}</span>
                          </div>
                          <div className="poll-option-stats">
                            <span className="poll-option-votes">
                              {voteCount} voto{voteCount !== 1 ? 's' : ''}
                            </span>
                            <span className="poll-option-percentage">
                              {percentage.toFixed(1)}%
                            </span>
                          </div>
                        </div>
                        {percentage > 0 && (
                          <div 
                            className={`poll-progress ${isVoted ? 'voted' : ''}`}
                            style={{ width: `${percentage}%` }}
                          />
                        )}
                      </button>
                    )
                  })}
                </div>

                {totalVotes > 0 ? (
                  <div className="poll-total">
                    📊 Total de votos: {totalVotes}
                  </div>
                ) : (
                  <div className="poll-total" style={{ fontStyle: 'italic', color: '#9ca3af' }}>
                    ¡Sé el primero en votar!
                  </div>
                )}
              </div>
            )}
        </div>
      </div>
    </NodeViewWrapper>
  )
}

/* PollNode extension */
export const PollNode = TiptapNode.create({
  name: "poll",
  group: "block",
  atom: true,
  draggable: true, // Habilitar arrastre nativo de TipTap
  addAttributes() {
    return {
      question: { default: "" },
      options: { default: ["", ""] },
      votes: { default: {} },
      hasBeenSaved: { default: false },
    }
  },
  parseHTML() {
    return [{ tag: "div[data-type='poll']" }]
  },
  renderHTML({ HTMLAttributes }) {
    return ["div", { ...HTMLAttributes, "data-type": "poll" }]
  },
  addNodeView() {
    return ReactNodeViewRenderer(PollComponent)
  },
})
