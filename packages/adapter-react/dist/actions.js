import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createContext, useContext, useState } from 'react';
export const ActionsContext = createContext({});
export function useActions() {
    if (typeof window !== 'undefined' && 'window' in globalThis) {
        return window.__EVOLV_ACTIONS__ || {};
    }
    return useContext(ActionsContext);
}
export function Form({ actionRef = 'page', onResult, children, ...props }) {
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
    const onSubmit = async (e) => {
        if (props.onSubmit)
            props.onSubmit(e);
        if (e.defaultPrevented)
            return;
        e.preventDefault();
        const form = e.currentTarget;
        const formData = new FormData(form);
        if (!formData.has('__evolv_action_id'))
            formData.append('__evolv_action_id', actionId);
        if (!formData.has('__evolv_action_token'))
            formData.append('__evolv_action_token', actionToken);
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
                if (onResult)
                    onResult(data);
            }
        }
        catch (error) {
            console.error('Action failed', error);
        }
    };
    return (_jsxs("form", { ...props, action: "/__evolv/action", method: "post", onSubmit: onSubmit, children: [actionId && _jsx("input", { type: "hidden", name: "__evolv_action_id", value: actionId }), actionToken && _jsx("input", { type: "hidden", name: "__evolv_action_token", value: actionToken }), children] }));
}
export function useActionState(actionRef, initialState) {
    const [state, setState] = useState(initialState);
    const [pending, setPending] = useState(false);
    const actions = useActions();
    const trigger = async (payload) => {
        setPending(true);
        try {
            let targetAction = actions[actionRef];
            if (!targetAction && actionRef.startsWith('layouts[')) {
                const match = actionRef.match(/layouts\[(\d+)\]/);
                if (match && actions.layouts)
                    targetAction = actions.layouts[parseInt(match[1], 10)];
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
            }
            else if (res.ok) {
                const data = await res.json();
                setState(data);
            }
        }
        finally {
            setPending(false);
        }
    };
    return [state, trigger, pending];
}
