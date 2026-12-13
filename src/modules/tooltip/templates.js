// templates.js: moved verbatim from src/modules/core/core.js (restructure step 1, no behavior change)

export const TNT_TOOLTIP_TEMPLATES = {
    resource: {
        header: {
            wood: {
                title: 'Wood',
                body: 'Production:<br><span class="tnt_tooltip_indent">1h: {1hwood}</span><br><span class="tnt_tooltip_indent">24h: {24hwood}</span><br>'
            },
            wine: {
                title: 'Wine',
                body: 'Production:<br><span class="tnt_tooltip_indent">1h: {1hwine}</span><br><span class="tnt_tooltip_indent">24h: {24hwine}</span><br>Luxury good consumed in Taverns to keep citizens happy.<br>Produced by Winegrowers.'
            },
            marble: {
                title: 'Marble',
                body: 'Production:<br><span class="tnt_tooltip_indent">1h: {1hmarble}</span><br><span class="tnt_tooltip_indent">24h: {24hmarble}</span><br>Used for structural buildings and town upgrades.<br>Supplied by Stonemasons.'
            },
            crystal: {
                title: 'Crystal Glass',
                body: 'Production:<br><span class="tnt_tooltip_indent">1h: {1hcrystal}</span><br><span class="tnt_tooltip_indent">24h: {24hcrystal}</span><br>Essential for research and scientific progress.<br>Refined by Opticians.'
            },
            sulfur: {
                title: 'Sulfur',
                body: 'Production:<br><span class="tnt_tooltip_indent">1h: {1hsulfur}</span><br><span class="tnt_tooltip_indent">24h: {24hsulfur}</span><br>Powerful military resource used to create weapons and explosives.<br>Extracted by Fireworkers.'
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
            wood: {
                title: 'Wood',
                body: '{cityName} wood: {value}'
            },
            wine: {
                title: 'Wine',
                body: '{cityName} wine: {value}'
            },
            marble: {
                title: 'Marble',
                body: '{cityName} marble: {value}'
            },
            crystal: {
                title: 'Crystal',
                body: '{cityName} crystal: {value}'
            },
            sulfur: {
                title: 'Sulfur',
                body: '{cityName} sulfur: {value}'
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
    building: {
        header: {
            default: {
                title: '{buildingName}',
                body: 'Max Level: {maxedLvl}'
            }
        },
        cell: {
            default: {
                title: '{buildingName} - {cityName}{levelText}',
                body: 'Status {statusText}{buildingLines}'
            }
        }
    }
};
