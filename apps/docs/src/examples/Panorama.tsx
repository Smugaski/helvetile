import { List, ListItem, Panorama, PanoramaItem } from 'helvetile';

/** One wide canvas. The title moves more slowly than the content. */
export function Basic() {
    return (
        <Panorama title="music + videos" style={{ height: 420 }}>
            <PanoramaItem title="collection">
                <List>
                    <ListItem title="music" onClick={() => {}} />
                    <ListItem title="videos" onClick={() => {}} />
                    <ListItem title="podcasts" onClick={() => {}} />
                </List>
            </PanoramaItem>
            <PanoramaItem title="history">
                <List>
                    <ListItem title="Phoenix" description="Bankrupt!" />
                    <ListItem title="Daughter" description="If You Leave" />
                </List>
            </PanoramaItem>
            <PanoramaItem title="new">Nothing new this week.</PanoramaItem>
        </Panorama>
    );
}
