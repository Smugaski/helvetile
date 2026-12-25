import { CameraIcon, MailIcon, MusicIcon, PhoneIcon, Tile, TileGrid, TileGroup } from 'helvetile';
import { useState } from 'react';

/** Shared data. */
const apps = {
    phone: { title: 'Phone', icon: <PhoneIcon />, size: 'small' },
    camera: { title: 'Camera', icon: <CameraIcon />, size: 'small' },
    mail: { title: 'Mail', icon: <MailIcon />, size: 'medium' },
    music: { title: 'Music', icon: <MusicIcon />, size: 'wide' },
} as const;

/** Tiles that people can arrange. Drag them, or press Shift with an arrow key. On touch, hold first. */
export function Arrange() {
    const [order, setOrder] = useState<string[]>(Object.keys(apps));
    return (
        <TileGrid>
            <TileGroup title="Everyday" columns={6} onReorder={setOrder}>
                {order.map((id) => (
                    <Tile key={id} onClick={() => {}} {...apps[id as keyof typeof apps]} />
                ))}
            </TileGroup>
        </TileGrid>
    );
}
