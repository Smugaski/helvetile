import { FolderIcon, MusicIcon, TreeView, type TreeNode } from 'helvetile';

/** Shared data. */
const nodes: TreeNode[] = [
    {
        id: 'music',
        label: 'Music',
        icon: <FolderIcon />,
        children: [
            { id: 'rock', label: 'Rock', icon: <MusicIcon /> },
            { id: 'jazz', label: 'Jazz', icon: <MusicIcon /> },
        ],
    },
    { id: 'pictures', label: 'Pictures', icon: <FolderIcon /> },
    { id: 'system', label: 'System', icon: <FolderIcon />, disabled: true },
];

/** Folders. */
export function Basic() {
    return <TreeView label="Files" nodes={nodes} defaultExpanded={['music']} />;
}
