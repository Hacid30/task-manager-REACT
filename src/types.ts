export interface Task {
    id: number;
    text: string;
    completed: boolean;
    priority: 'high' | 'medium' | 'low';
    date: number;
    isDeleting?: boolean;
}

export type AISubtaskDraft = Pick<Task, 'text' | 'priority'>;

export interface AIBreakdownResponse {
    subtasks: AISubtaskDraft[];
}