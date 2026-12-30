import { Task } from "../types";
import React, { useState, useEffect } from "react";
import "../App.css"
import checkImg from '../assets/img/marca-verifica.avif'
import { breakDownGoalWithAI } from "../services/aiService";

export type ModalType = 'success' | 'edited' | 'eliminated' | 'deleteAll' | 'editing' | 'ai' |'';

interface TaskModalProps {
    task: Task | null;
    onUpdateTask: (id: number, text: string, priority: Task['priority']) => void;
    onAddTask: (text: string, priority: Task['priority']) => void;
    onClose: () => void;
    modalType: ModalType;
    sendModalType: (type: ModalType) => void;
} 

function TaskModal({task, onUpdateTask, onAddTask, onClose, modalType, sendModalType}:TaskModalProps){
    const [editText, setEditText] = useState(task ? task.text : '');
    const [priority, setPriority] = useState<Task['priority']>(task ? task.priority : 'medium');
    const [aiInput, setAiInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [erroIa, setErroIa] = useState(false);

    useEffect(() => {
        if (task) {
            setEditText(task.text);
            setPriority(task.priority || 'medium');
        }
    }, [task]);

    const handSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(task === null) return;
        onUpdateTask(task.id, editText, priority);
        sendModalType('edited');
    }

    useEffect( () => {
        if(modalType === 'edited' || modalType === 'success' 
            || modalType === 'eliminated' || modalType === 'deleteAll'
        ){
            const timer = setTimeout(() =>{
                onClose()
            }, 2000)

            return () => clearTimeout(timer);
        }
    }, [modalType, onClose]
    );

    const handleAISubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if(aiInput.trim() === '') return;
        
        setIsLoading(true);
        setErroIa(false);

        try {
            const response = await breakDownGoalWithAI(aiInput);

            response.subtasks.forEach(subtask => {
                onAddTask(subtask.text, subtask.priority);
            });

            setAiInput('');
            onClose();

        } catch (error) {
            console.error('Falló el desglose con IA:', error);
            setErroIa(true);
        } finally {
            setIsLoading(false);
        }
    }
    
    if(modalType === 'editing'){
        return(
            <form onSubmit={handSubmit}>
                <h2>EDITAR TAREA</h2>
                <label>Título:</label>
                <input 
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                />

                <label>Prioridad: </label>
                <select  value={priority} onChange={(e) => setPriority(e.target.value as Task['priority'])}>
                    <option value="high">Alta</option>
                    <option value="medium">Media</option>
                    <option value="low">Baja</option>
                </select>

                <button className="guardarTarea aprobado" title="Botón para guardar tarea" type="submit" >Guardar</button>
                <button className="cancelarTarea" title="Botón para cancelar edicion" type="button" onClick={onClose}>Cancelar</button>
                </form>
        )
    }
    if(modalType === 'edited'){
        return(
            <div className="RealizedStates">
                <p>!La tarea se edito correctamente!</p>
                <img src={checkImg} alt="confirm" />
            </div>
        )
    }
    if(modalType === 'success'){
        return(
            <div className="RealizedStates">
                <p>!La tarea se agregó correctamente!</p>
                <img src={checkImg} alt="confirm" />
            </div>
        )
    }
    if(modalType === 'eliminated'){
        return(
            <div className="RealizedStates">
                <p>!La tarea se elimino correctamente!</p>
                <img src={checkImg} alt="confirm" />
            </div>
        )
    }
    if(modalType === 'deleteAll'){
        return(
            <div className="RealizedStates">
                <p>!Todas las tareas se han eliminado correctamente!</p>
                <img src={checkImg} alt="confirm" />
            </div>
        )
    }
    if(modalType === 'ai'){
        return(
            <div>
                <h3>Desglosar Objetivo con IA</h3>
                <p>Escribe tu meta grande y la IA creará subtareas priorizadas para ti.</p>
                <form onSubmit={handleAISubmit}>
                    <textarea
                        value={aiInput}
                        onChange={(e) => setAiInput(e.target.value)}
                        placeholder="Ej: Organizar mi viaje de vacaciones a San Andrés"
                        disabled={isLoading}
                        rows={4}
                        required
                    />

                    {erroIa && <p className="error">Ocurrió un error de conexión con la IA. Inténtalo de nuevo.</p>}

                    <div className="modal-buttons">
                        <button type="submit" disabled={isLoading}>
                            {isLoading ? 'Generando...' : 'Desglosar'}
                        </button>
                        <button type="button" onClick={onClose} disabled={isLoading}>
                            Cancelar
                        </button>
                    </div>
                </form>

            </div>
        )
    }


    return null;
}

export default TaskModal;