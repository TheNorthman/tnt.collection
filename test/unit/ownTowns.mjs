// The real get.city.own / ownIds for tests that stub the rest of tnt.ikariam.get: they read the town records the test set up.
export function withOwnTowns(tnt) {
    const city = ((tnt.ikariam ||= {}).get ||= {}).city ||= {};
    const all = () => tnt.data?.storage?.city || {};
    city.own = (id) => (id === undefined ? Object.fromEntries(Object.entries(all()).map(([k, v]) => [k, { ...v }])) : (id !== null && all()[id] ? { ...all()[id] } : undefined));
    city.ownIds = () => Object.keys(all());
}
