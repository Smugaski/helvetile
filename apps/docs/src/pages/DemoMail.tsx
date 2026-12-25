import {
    AddIcon,
    AppBar,
    DeleteIcon,
    List,
    ListItem,
    ListIcon,
    MessageProvider,
    SearchIcon,
    SyncIcon,
    Tabs,
    useToast,
} from 'helvetile';
import { useState } from 'react';

interface Mail {
    id: string;
    from: string;
    subject: string;
    time: string;
    unread?: boolean;
    urgent?: boolean;
}

const inbox: Mail[] = [
    { id: '1', from: 'Marla Harvey', subject: 'Website updates', time: '4:17p', unread: true },
    { id: '2', from: 'Ed Bradley', subject: 'Lunch on Thursday?', time: '3:50p', unread: true },
    {
        id: '3',
        from: 'Tina Makovec',
        subject: 'The train leaves at six',
        time: '1:02p',
        urgent: true,
    },
    { id: '4', from: 'Garth Fort', subject: 'Photos from the lake', time: '11:24a' },
    { id: '5', from: 'Carole Poland', subject: 'Budget for next year', time: 'Wed', urgent: true },
    { id: '6', from: 'Dan Jump', subject: 'Welcome, everyone', time: 'Tue' },
    { id: '7', from: 'Ingrid Berg', subject: 'Keys', time: 'Mon' },
];

/** A phone mail app: a Pivot of filters over an app bar. */
export default function DemoMail() {
    const [mails, setMails] = useState(inbox);
    const toast = useToast();
    const read = (id: string) =>
        setMails(mails.map((m) => (m.id === id ? { ...m, unread: false } : m)));
    const list = (shown: Mail[]) => (
        <List className="mail-list">
            {shown.map((mail) => (
                <ListItem
                    key={mail.id}
                    title={mail.from}
                    description={mail.subject}
                    end={mail.time}
                    data-unread={mail.unread}
                    onClick={() => read(mail.id)}
                />
            ))}
            {!shown.length && <li>There is nothing here.</li>}
        </List>
    );
    return (
        <MessageProvider>
            <div className="demo-mail">
                <h1 className="hv-sr-only">Mail</h1>
                <Tabs
                    label="Mail"
                    title="CONTOSO"
                    items={[
                        { value: 'inbox', label: 'inbox', content: list(mails) },
                        {
                            value: 'unread',
                            label: 'unread',
                            content: list(mails.filter((m) => m.unread)),
                        },
                        {
                            value: 'urgent',
                            label: 'urgent',
                            content: list(mails.filter((m) => m.urgent)),
                        },
                    ]}
                />
                <AppBar
                    label="Mail commands"
                    commands={[
                        { id: 'new', label: 'new', icon: <AddIcon /> },
                        { id: 'select', label: 'select', icon: <ListIcon /> },
                        {
                            id: 'sync',
                            label: 'sync',
                            icon: <SyncIcon />,
                            onClick: () => void toast.show({ title: 'Up to date' }),
                        },
                        { id: 'search', label: 'search', icon: <SearchIcon /> },
                    ]}
                    secondaryCommands={[
                        {
                            id: 'empty',
                            label: 'delete all',
                            icon: <DeleteIcon />,
                            onClick: () => setMails([]),
                        },
                        { id: 'restore', label: 'restore', onClick: () => setMails(inbox) },
                    ]}
                />
            </div>
        </MessageProvider>
    );
}
