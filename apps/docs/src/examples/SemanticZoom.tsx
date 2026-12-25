import { List, ListItem, SemanticZoom, Tile, TileGrid, TileGroup } from 'helvetile';

/** Zoom out for the overview. Use the button, pinch, or hold Ctrl and turn the wheel. */
export function Basic() {
    return (
        <SemanticZoom
            style={{ height: 300 }}
            zoomedIn={
                <List>
                    {['Alps', 'Baltic', 'Crete', 'Dunes', 'Etna', 'Fjords'].map((name) => (
                        <ListItem key={name} title={name} description="12 photos" />
                    ))}
                </List>
            }
            zoomedOut={(zoomIn) => (
                <TileGrid>
                    <TileGroup columns={4}>
                        <Tile title="2024" onClick={zoomIn} />
                        <Tile title="2025" onClick={zoomIn} />
                    </TileGroup>
                </TileGrid>
            )}
        />
    );
}
