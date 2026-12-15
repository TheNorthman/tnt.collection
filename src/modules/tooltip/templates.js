// templates.js: titles and fixed texts of the tooltips (moved from src/modules/core/core.js). The resource header tooltips only hold
// the description; production, numbers and costs are built in tooltip.js with src/shared/tipFormat.js.

export const TNT_TOOLTIP_TEMPLATES = {
    resource: {
        header: {
            wood: {
                title: 'Wood',
                body: ''
            },
            wine: {
                title: 'Wine',
                body: 'Luxury good consumed in Taverns to keep citizens happy.<br>Produced by Winegrowers.'
            },
            marble: {
                title: 'Marble',
                body: 'Used for structural buildings and town upgrades.<br>Supplied by Stonemasons.'
            },
            crystal: {
                title: 'Crystal Glass',
                body: 'Essential for research and scientific progress.<br>Refined by Opticians.'
            },
            sulfur: {
                title: 'Sulfur',
                body: 'Powerful military resource used to create weapons and explosives.<br>Extracted by Fireworkers.'
            },
            population: {
                title: 'Population',
                body: 'Total inhabitants of your city.<br>Affects growth, tax income, and workforce availability.'
            },
            citizens: {
                title: 'Citizens',
                body: 'Free population available for jobs,<br>research, or military service.'
            }
        },
        cell: {
            // wood, wine, marble, crystal, sulfur: one layout, lines are built in tooltip.js (stock, production, capacity, time to full)
            default: {
                title: '{resourceName} - {cityName}',
                body: '{lines}'
            },
            population: {
                title: 'Population',
                body: '{cityName} population: {value}'
            },
            citizens: {
                title: 'Citizens',
                body: '{cityName} citizens: {value}'
            }
        }
    },
    mine: {
        cell: {
            default: {
                title: '{mineName}',
                body: '{lines}'
            }
        }
    },
    building: {
        header: {
            default: {
                title: '{buildingName}',
                body: 'Max Level: {maxedLvl}'
            }
        },
        cell: {
            default: {
                title: '{buildingName}{levelText}',
                body: ''
            }
        }
    }
};
