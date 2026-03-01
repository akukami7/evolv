import React, { createContext, useContext, useState, FormEvent } from 'react';

// This matches window.__EVOLV_ACTIONS__ map
export type ActionsMap = Record<string, any>;

export const ActionsContext = createContext<ActionsMap>({});

export function useActions() {
    if (typeof window !== 'undefined' && 'window' in globalThis) {
        return (window as any).__EVOLV_ACTIONS__ || {};
    }
    return useContext(ActionsContext);
}

export interface FormProps extends React.FormHTMLAttributes<HTMLFormElement> {
    actionRef?: string; // e.g. 'page' or 'layouts[0]'
    onResult?: (res: any) => void;
}

export function Form({ actionRef = 'page', onResult, children, ...props }: FormProps) {
    const actions = useActions();

    let targetAction = actions[actionRef];
    if (!targetAction && actionRef.startsWith('layouts[')) {
        const match = actionRef.match(/layouts\[(\d+)\]/);
        if (match && actions.layouts) {
            targetAction = actions.layouts[parseInt(match[1], 10)];
        }
    }

    const actionId = targetAction?.id || '';
    const actionToken = targetAction?.token || '';

    const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
        if (props.onSubmit) props.onSubmit(e);
        if (e.defaultPrevented) return;

        e.preventDefault();

        const form = e.currentTarget;
        const formData = new FormData(form);

        if (!formData.has('__evolv_action_id')) formData.append('__evolv_action_id', actionId);
        if (!formData.has('__evolv_action_token')) formData.append('__evolv_action_token', actionToken);

        try {
            const res = await fetch('/__evolv/action', {
                method: 'POST',
                body: formData,
                headers: {
                    'x-evolv-action-kind': 'form'
                }
            });

            if (res.redirected) {
                window.location.href = res.url;
                return;
            }

            if (res.ok) {
                const data = await res.json();
                if (onResult) onResult(data);
            }
        } catch (error) {
            console.error('Action failed', error);
        }
    };

    return (
        <form {...props} action="/__evolv/action" method="post" onSubmit={onSubmit}>
            {actionId && <input type="hidden" name="__evolv_action_id" value={actionId} />}
            {actionToken && <input type="hidden" name="__evolv_action_token" value={actionToken} />}
            {children}
        </form>
    );
}

export function useActionState<State, Payload>(
    actionRef: string,
    initialState: State
): [State, (payload: Payload) => void, boolean] {
    const [state, setState] = useState<State>(initialState);
    const [pending, setPending] = useState(false);
    const actions = useActions();

    const trigger = async (payload: Payload) => {
        setPending(true);
        try {
            let targetAction = actions[actionRef];
            if (!targetAction && actionRef.startsWith('layouts[')) {
                const match = actionRef.match(/layouts\[(\d+)\]/);
                if (match && actions.layouts) targetAction = actions.layouts[parseInt(match[1], 10)];
            }
            const actionId = targetAction?.id || '';
            const actionToken = targetAction?.token || '';

            const res = await fetch('/__evolv/action', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-evolv-action-kind': 'json',
                    'x-evolv-action-id': actionId,
                    'x-evolv-action-token': actionToken
                },
                body: JSON.stringify(payload)
            });

            if (res.redirected) {
                window.location.href = res.url;
            } else if (res.ok) {
                const data = await res.json();
                setState(data as State);
            }
        } finally {
            setPending(false);
        }
    };

    return [state, trigger, pending];
}
