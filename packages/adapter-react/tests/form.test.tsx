import { describe, test, expect } from 'vitest';
import { Form, ActionsContext } from '../src/actions.js';
import { renderToString } from 'react-dom/server';
import React from 'react';

describe('Form SSR', () => {
    test('renders form with hidden action inputs', () => {
        const actionsMap = {
            page: {
                id: 'test-action-id',
                token: 'test-action-token'
            }
        };

        const html = renderToString(
            <ActionsContext.Provider value={actionsMap}>
                <Form actionRef="page">
                    <button type="submit">Submit</button>
                </Form>
            </ActionsContext.Provider>
        );

        expect(html).toContain('action="/__evolv/action"');
        expect(html).toContain('method="post"');
        expect(html).toContain('name="__evolv_action_id"');
        expect(html).toContain('value="test-action-id"');
        expect(html).toContain('name="__evolv_action_token"');
        expect(html).toContain('value="test-action-token"');
    });

    test('renders layout actions correctly', () => {
        const actionsMap = {
            layouts: [
                { id: 'layout-0-id', token: 'layout-0-token' }
            ]
        };

        const html = renderToString(
            <ActionsContext.Provider value={actionsMap}>
                <Form actionRef="layouts[0]">
                    <button type="submit">Submit</button>
                </Form>
            </ActionsContext.Provider>
        );

        expect(html).toContain('value="layout-0-id"');
    });
});
