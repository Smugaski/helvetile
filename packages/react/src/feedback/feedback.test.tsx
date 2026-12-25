import { act, fireEvent, screen } from '@testing-library/react';
import { vi } from 'vitest';
import {
    Badge,
    Button,
    MessageBar,
    ProgressBar,
    ProgressRing,
    SettingsFlyout,
    Skeleton,
    ToastProvider,
    useToast,
    type ToastApi,
} from '../index.js';
import { itBehavesLikeAComponent, renderHv } from '../test/harness.js';

itBehavesLikeAComponent('ProgressBar', <ProgressBar value={40} />);
itBehavesLikeAComponent('ProgressBar indeterminate', <ProgressBar />);
itBehavesLikeAComponent('ProgressRing', <ProgressRing />);
itBehavesLikeAComponent('Skeleton', <Skeleton />);
itBehavesLikeAComponent('Badge', <Badge count={5} label="5 unread" />);
itBehavesLikeAComponent(
    'MessageBar',
    <MessageBar severity="error" title="Offline" onDismiss={() => {}}>
        Try again.
    </MessageBar>,
);

it('ProgressBar exposes and limits its value', () => {
    const view = renderHv(<ProgressBar value={150} max={120} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '120');
    view.unmount();
    renderHv(<ProgressBar />);
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow');
});

it('Badge caps its count, hides at zero and speaks its label', () => {
    const { container } = renderHv(
        <>
            <Badge count={120} label="120 unread" />
            <Badge count={0} />
        </>,
    );
    expect(container.querySelectorAll('.hv-badge')).toHaveLength(1);
    expect(screen.getByText('99+')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('120 unread')).toBeInTheDocument();
});

describe('toasts', () => {
    let api: ToastApi;
    const Grab = () => {
        api = useToast();
        return null;
    };
    beforeEach(() => {
        vi.useFakeTimers();
        renderHv(
            <ToastProvider>
                <Grab />
            </ToastProvider>,
        );
    });
    afterEach(() => void vi.useRealTimers());
    const toasts = () => document.querySelectorAll('.hv-toast');

    it('announces politely, or assertively for errors, and leaves on time', () => {
        act(() => void api.show({ title: 'Saved', duration: 1000 }));
        expect(screen.getByRole('status')).toHaveTextContent('Saved');
        act(() => void api.show({ title: 'Failed', severity: 'error', duration: 0 }));
        expect(screen.getByRole('alert')).toHaveTextContent('Failed');
        expect(toasts()).toHaveLength(2);
        act(() => void vi.advanceTimersByTime(1000));
        expect(toasts()).toHaveLength(1);
    });

    it('waits while the pointer is over it', () => {
        act(() => void api.show({ title: 'Saved', duration: 2000 }));
        act(() => void vi.advanceTimersByTime(500));
        fireEvent.pointerEnter(toasts()[0]!);
        act(() => void vi.advanceTimersByTime(9000));
        expect(toasts()).toHaveLength(1);
        fireEvent.pointerLeave(toasts()[0]!);
        act(() => void vi.advanceTimersByTime(1500));
        expect(toasts()).toHaveLength(0);
    });
});

it('announces every toast shown at the same moment', () => {
    let toast!: ToastApi;
    const Grab = () => {
        toast = useToast();
        return null;
    };
    renderHv(
        <ToastProvider>
            <Grab />
        </ToastProvider>,
    );
    act(() => {
        toast.show({ title: 'First' });
        toast.show({ title: 'Second' });
    });
    expect(screen.getByRole('status')).toHaveTextContent('First');
    expect(screen.getByRole('status')).toHaveTextContent('Second');
});

it('closing a toast leaves an open flyout alone', () => {
    const change = vi.fn();
    let toast!: ToastApi;
    const Grab = () => {
        toast = useToast();
        return null;
    };
    renderHv(
        <ToastProvider>
            <Grab />
            <SettingsFlyout defaultOpen title="Settings" onOpenChange={change}>
                body
            </SettingsFlyout>
        </ToastProvider>,
    );
    act(() => void toast.show({ title: 'Saved', duration: 0 }));
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Dismiss: Saved' }));
    expect(change).not.toHaveBeenCalled();
    fireEvent.pointerDown(document.body);
    expect(change).toHaveBeenCalledWith(false);
});

it('message texts can be translated', () => {
    let toast!: ToastApi;
    const Grab = () => {
        toast = useToast();
        return null;
    };
    renderHv(
        <ToastProvider
            formatDismiss={(title) => `Sluit ${title}`}
            severityLabels={{ warning: 'Let op' }}
        >
            <Grab />
            <MessageBar severity="error" severityLabel="Fout">
                kapot
            </MessageBar>
        </ToastProvider>,
    );
    act(() => void toast.show({ title: 'Schijf vol', severity: 'warning' }));
    expect(screen.getByRole('button', { name: 'Sluit Schijf vol' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Let op' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Fout' })).toBeInTheDocument();
});

it('a toast can carry an action', () => {
    let toast!: ToastApi;
    const Grab = () => {
        toast = useToast();
        return null;
    };
    renderHv(
        <ToastProvider>
            <Grab />
        </ToastProvider>,
    );
    const undo = vi.fn();
    act(() => void toast.show({ title: 'Deleted', action: <Button onClick={undo}>Undo</Button> }));
    const button = screen.getByRole('button', { name: 'Undo' });
    expect(button.closest('.hv-toast')).not.toBeNull();
    fireEvent.click(button);
    expect(undo).toHaveBeenCalledOnce();
});
