const assert = require('node:assert/strict');
const {describe, it} = require('node:test');
const {createClientContext} = require('../client-context');
const {Battle: ServerBattle} = require('../../caches/pokemon-showdown/dist/sim/battle');
const {context: c} = createClientContext(['battle-text-parser', 'battle-scene-stub', 'battle', 'battle-tooltips']);
for (const [file, key] of [['pokedex', 'BattlePokedex'], ['moves', 'BattleMovedex'], ['items', 'BattleItems'],
	['abilities', 'BattleAbilities'], ['typechart', 'BattleTypeChart'], ['teambuilder-tables', 'BattleTeambuilderTable']]) {
	c[key] = require(`../../play.pokemonshowdown.com/data/${file}`)[key];
}
c.BattleLog = {escapeHTML: value => String(value)};
const plain = value => JSON.parse(JSON.stringify(value));
const row = (species, types) => `<span style="white-space:nowrap"><psicon pokemon="${species}" />` +
	types.map(type => `<psicon type="${type}" /> `).join('') + '</span>';
function fixture() {
	return new c.Battle({debug: true, log: ['|gen|9', '|tier|[Gen 9] NatDex Camove Chaos', '|clearpoke',
		'|poke|p1|Mew|', '|poke|p1|Mew|', '|poke|p2|Corviknight|']});
}

describe('Revealed battle format typing', () => {
	it('reads the actual server Team Type Preview rows without assuming moves or changing dex data', () => {
		const server = new ServerBattle({formatid: 'gen9camomons@@@NatDex Mod,!Obtainable Moves,!Team Preview,Team Type Preview',
			seed: [1, 2, 3, 4], p1: {name: 'One', team: [
				{species: 'Mew', moves: ['Flamethrower', 'Surf']},
				{species: 'Mew', moves: ['Energy Ball', 'Thunderbolt']},
			]}, p2: {name: 'Two', team: [{species: 'Corviknight', moves: ['Roost', 'Body Press']}]}});
		const battle = new c.Battle({debug: true, log: server.log});
		assert.deepEqual(plain(battle.p1.pokemon.map(pokemon => pokemon.getTypeList())), [['Fire', 'Water'], ['Grass', 'Electric']]);
		assert.deepEqual(plain(battle.p2.pokemon[0].getTypeList()), ['Flying', 'Fighting']);
		assert.deepEqual(plain(c.Dex.species.get('Mew').types), ['Psychic']);
		const tooltips = new c.BattleTooltips(battle);
		const html = tooltips.renderDataPreview(battle.p1.pokemon[0]);
		assert(html.includes('alt="Fire"') && html.includes('alt="Water"'));
		assert(!html.includes('alt="Psychic"'));
		battle.myPokemon = [{ident: 'p1: Mew', speciesForme: 'Mew', moves: ['flamethrower', 'surf']}];
		assert.deepEqual(plain(tooltips.getPokemonTypes(battle.myPokemon[0])), ['Fire', 'Water']);
		server.destroy();
	});

	it('uses switch-in announcements before any moves have been revealed', () => {
		for (const format of ['[Gen 9] Camomons', '[Gen 9] NatDex Camove Chaos']) {
			const battle = new c.Battle({debug: true, log: ['|gen|9', '|tier|' + format, '|start',
				'|switch|p1a: Mew|Mew|300/300',
				'|-start|p1a: Mew|typechange|Fire/Water|[silent]|[from] format: Camomons Mod']});
			const pokemon = battle.p1.active[0];
			assert.equal(pokemon.moveTrack.length, 0);
			assert.deepEqual(plain(pokemon.moddedType), ['Fire', 'Water']);
			assert.deepEqual(plain(new c.BattleTooltips(battle).getPokemonTypes(pokemon)), ['Fire', 'Water']);
		}
	});

	it('retains entry typing on the bench and keeps temporary changes out of data preview', () => {
		const battle = fixture();
		battle.run('|raw|' + row('mew', ['Fire', 'Water']) + '/' + row('mew', ['Grass', 'Electric']));
		battle.run('|raw|' + row('corviknight', ['Normal', 'Fighting']));
		battle.run('|start');
		battle.run('|switch|p1a: First|Mew|300/300');
		battle.run('|-start|p1a: First|typechange|Fire/Water|[silent]|[from] format: Camomons Mod');
		const pokemon = battle.p1.active[0], tooltips = new c.BattleTooltips(battle);
		battle.run('|-start|p1a: First|typechange|Water|[from] move: Soak');
		assert.deepEqual(plain(pokemon.getTypeList()), ['Water']);
		assert(tooltips.renderDataPreview(pokemon).includes('alt="Fire"'));
		battle.run('|switch|p1a: Second|Mew|300/300');
		assert.deepEqual(plain(pokemon.getTypeList()), ['Fire', 'Water']);
		assert.deepEqual(plain(battle.p1.active[0].getTypeList()), ['Grass', 'Electric']);
		pokemon.terastallized = 'Steel';
		assert.deepEqual(plain(tooltips.getPokemonTypes(pokemon)), ['Steel']);
		assert.deepEqual(plain(tooltips.getPokemonTypes(pokemon, true)), ['Fire', 'Water']);
		assert(!tooltips.renderDataPreview(pokemon).includes('alt="Steel"'));
	});

	it('ignores malformed or unrelated HTML instead of assigning types to the wrong slot', () => {
		const battle = fixture();
		for (const html of [row('corviknight', ['Fire']), row('mew', ['Fake']) + row('mew', ['Water']),
			row('mew', ['Fire']), '<div><psicon pokemon="mew" /><psicon type="Fire" /></div>']) {
			battle.run('|raw|' + html);
		}
		assert(battle.p1.pokemon.every(pokemon => !pokemon.moddedType.length));
		battle.run('|raw|' + row('mew', ['Fire']) + '/' + row('mew', ['Water']));
		assert.deepEqual(plain(battle.p1.pokemon.map(pokemon => pokemon.getTypeList())), [['Fire'], ['Water']]);
	});
});
