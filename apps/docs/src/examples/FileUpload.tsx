import { FileUpload } from 'helvetile';

/** Drop files or browse. */
export function Basic() {
    return <FileUpload label="Photos" accept="image/*" multiple />;
}
