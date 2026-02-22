import { curriculum } from '../src';

describe('Curriculum data', () => {
  // T-4.1 curriculum contient exactement 3 galaxies
  it('T-4.1 contient exactement 3 galaxies', () => {
    expect(curriculum).toHaveLength(3);
  });

  // T-4.2 Galaxie 1 contient 4 planetes
  it('T-4.2 la galaxie 1 contient 4 planetes', () => {
    expect(curriculum[0]?.planets).toHaveLength(4);
  });

  // T-4.3 Galaxie 2 contient 3 planetes
  it('T-4.3 la galaxie 2 contient 3 planetes', () => {
    expect(curriculum[1]?.planets).toHaveLength(3);
  });

  // T-4.4 Galaxie 3 contient 3 planetes
  it('T-4.4 la galaxie 3 contient 3 planetes', () => {
    expect(curriculum[2]?.planets).toHaveLength(3);
  });

  // T-4.5 Chaque planete contient 3 missions + 1 projet
  it('T-4.5 chaque planete contient 3 missions et 1 projet', () => {
    for (const galaxy of curriculum) {
      for (const planet of galaxy.planets) {
        expect(planet.missions).toHaveLength(4);
        expect(planet.missions.filter((mission) => mission.type === 'mission')).toHaveLength(3);
        expect(planet.missions.filter((mission) => mission.type === 'project')).toHaveLength(1);
      }
    }
  });

  // T-4.6 Le total des activites est 40
  it('T-4.6 le total des activites est 40', () => {
    const total = curriculum.reduce(
      (accGalaxy, galaxy) =>
        accGalaxy +
        galaxy.planets.reduce((accPlanet, planet) => accPlanet + planet.missions.length, 0),
      0,
    );

    expect(total).toBe(40);
  });

  // T-4.7 Tous les IDs sont uniques dans le curriculum
  it('T-4.7 les IDs de galaxies, planetes et missions sont uniques dans leur contexte', () => {
    const galaxyIds = curriculum.map((galaxy) => galaxy.id);
    expect(new Set(galaxyIds).size).toBe(galaxyIds.length);

    const planetIds = curriculum.flatMap((galaxy) => galaxy.planets.map((planet) => planet.id));
    expect(new Set(planetIds).size).toBe(planetIds.length);

    const missionCompositeIds = curriculum.flatMap((galaxy) =>
      galaxy.planets.flatMap((planet) =>
        planet.missions.map((mission) => `${galaxy.id}-${planet.id}-${mission.id}`),
      ),
    );
    expect(new Set(missionCompositeIds).size).toBe(missionCompositeIds.length);
  });

  // T-4.8 Chaque mission a un titre, une description et une duree
  it('T-4.8 chaque mission contient titre, description et duree', () => {
    for (const galaxy of curriculum) {
      for (const planet of galaxy.planets) {
        for (const mission of planet.missions) {
          expect(mission.title).toBeTruthy();
          expect(mission.description).toBeTruthy();
          expect(mission.duration).toBeGreaterThan(0);
        }
      }
    }
  });
});
