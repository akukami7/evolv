import React from 'react';
export type ActionsMap = Record<string, any>;
export declare const ActionsContext: React.Context<ActionsMap>;
export declare function useActions(): any;
export interface FormProps extends React.FormHTMLAttributes<HTMLFormElement> {
    actionRef?: string;
    onResult?: (res: any) => void;
}
export declare function Form({ actionRef, onResult, children, ...props }: FormProps): import("react/jsx-runtime").JSX.Element;
export declare function useActionState<State, Payload>(actionRef: string, initialState: State): [State, (payload: Payload) => void, boolean];
//# sourceMappingURL=actions.d.ts.map