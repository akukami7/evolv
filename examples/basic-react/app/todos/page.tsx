import React from 'react';
import type { LoadContext, ActionContext } from '@evolv/core';
import { Form } from '@evolv/react';

// In-memory data store for the example
const todos: { id: number; text: string; done: boolean }[] = [
    { id: 1, text: 'Learn Evolv Framework', done: true },
    { id: 2, text: 'Build Server Actions', done: false }
];

export async function load(ctx: LoadContext) {
    return {
        type: 'data',
        data: { todos }
    };
}

export async function action(input: unknown, ctx: ActionContext) {
    const formData = input as FormData;
    const actionType = formData.get('_actionType');

    if (actionType === 'add') {
        const text = formData.get('text') as string;
        if (text) {
            todos.push({
                id: Date.now(),
                text,
                done: false
            });
        }
    } else if (actionType === 'delete') {
        const id = parseInt(formData.get('id') as string, 10);
        const index = todos.findIndex(t => t.id === id);
        if (index !== -1) {
            todos.splice(index, 1);
        }
    } else if (actionType === 'toggle') {
        const id = parseInt(formData.get('id') as string, 10);
        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.done = !todo.done;
        }
    }

    return {
        type: 'revalidate',
        paths: ['/todos'],
        then: {
            type: 'redirect',
            location: '/todos'
        }
    };
}

export default function TodosPage({ data }: { data: { todos: typeof todos } }) {
    return (
        <div style={{ maxWidth: '400px', margin: '0 auto', fontFamily: 'sans-serif' }}>
            <h1>Todos (Server Actions)</h1>

            <Form actionRef="page" style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
                <input type="hidden" name="_actionType" value="add" />
                <input
                    type="text"
                    name="text"
                    placeholder="New todo..."
                    required
                    style={{ flex: 1, padding: '8px' }}
                />
                <button type="submit" style={{ padding: '8px 16px' }}>Add</button>
            </Form>

            <ul style={{ listStyle: 'none', padding: 0 }}>
                {data.todos.map(todo => (
                    <li key={todo.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 0', borderBottom: '1px solid #eee' }}>
                        <Form actionRef="page" style={{ margin: 0 }}>
                            <input type="hidden" name="_actionType" value="toggle" />
                            <input type="hidden" name="id" value={todo.id.toString()} />
                            <input
                                type="checkbox"
                                checked={todo.done}
                                onChange={(e) => e.target.form?.submit()}
                            />
                        </Form>

                        <span style={{ flex: 1, textDecoration: todo.done ? 'line-through' : 'none', color: todo.done ? '#888' : 'inherit' }}>
                            {todo.text}
                        </span>

                        <Form actionRef="page" style={{ margin: 0 }}>
                            <input type="hidden" name="_actionType" value="delete" />
                            <input type="hidden" name="id" value={todo.id.toString()} />
                            <button type="submit" style={{ background: 'transparent', border: 'none', color: 'red', cursor: 'pointer' }}>
                                ✕
                            </button>
                        </Form>
                    </li>
                ))}
                {data.todos.length === 0 && <p>No todos yet!</p>}
            </ul>
        </div>
    );
}
