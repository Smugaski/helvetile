import { Hub, HubSection, List, ListItem, Tile, TileGrid, TileGroup } from 'helvetile';

/** Sections side by side. On phones they stack. */
export function Basic() {
    return (
        <Hub label="News">
            <HubSection title="Top stories" onTitleClick={() => {}} width={320}>
                <List>
                    <ListItem title="City opens new tram line" description="10 minutes ago" />
                    <ListItem title="Museum is free on Sundays" description="1 hour ago" />
                    <ListItem title="Rain until Thursday" description="2 hours ago" />
                </List>
            </HubSection>
            <HubSection title="Topics" width={340}>
                <TileGrid>
                    <TileGroup columns={4}>
                        <Tile title="Sport" color="green" />
                        <Tile title="Travel" color="orange" />
                        <Tile title="Science" color="violet" />
                        <Tile title="Food" color="crimson" />
                    </TileGroup>
                </TileGrid>
            </HubSection>
            <HubSection title="Weather" width={260}>
                Eight degrees and cloudy.
            </HubSection>
        </Hub>
    );
}
