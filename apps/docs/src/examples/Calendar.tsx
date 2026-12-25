import { Calendar } from 'helvetile';

/** A month at a time. Phones can swipe between months. */
export function Basic() {
    return <Calendar defaultValue={new Date()} />;
}

/** Days that cannot be chosen. */
export function Weekdays() {
    return <Calendar isDisabled={(date) => date.getDay() % 6 === 0} />;
}
