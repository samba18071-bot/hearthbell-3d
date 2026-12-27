import assert from 'node:assert/strict';
import test from 'node:test';
import { CHAPTERS } from '../src/game/chapters.ts';
import { PHYSICS } from '../src/game/constants.ts';
import { CHAPTER_ORDER, CHAPTER_STORY, COTTAGE_LORE, STORY_SPEAKERS } from '../src/game/story.ts';
import { getBridgeDeckHeight, getTerrainHeight, isOnFrozenPond, resolveWallCollisions, sampleWalkableSurface } from '../src/game/world.ts';
import { SPEAKER_PORTRAITS } from '../src/ui/portraits.ts';

function ptInRect(cx, cz, hw, hd, rot, px, pz, pad = 0) {
  const dx = px - cx;
  const dz = pz - cz;
  const lx = dx * Math.cos(-rot) - dz * Math.sin(-rot);
  const lz = dx * Math.sin(-rot) + dz * Math.cos(-rot);
  return Math.abs(lx) <= hw + pad && Math.abs(lz) <= hd + pad;
}

test('all story chapters have complete intro, quest, lore, and portrait data', () => {
  assert.deepEqual(CHAPTER_ORDER, CHAPTERS.map((c) => c.id));
  const speakerIds = Object.keys(STORY_SPEAKERS);

  for (const id of speakerIds) {
    assert.ok(SPEAKER_PORTRAITS[id]?.includes('<svg'), `missing SVG portrait for ${id}`);
  }

  for (const ch of CHAPTERS) {
    const story = CHAPTER_STORY[ch.id];
    assert.ok(story, `missing CHAPTER_STORY for ${ch.id}`);
    assert.ok(story.intro.length >= 2, `${ch.id} should have at least 2 intro dialogue lines`);
    assert.ok(story.questHearths.length > 0);
    assert.ok(story.questBells.length > 0);
    for (const line of [...story.intro, ...story.outro]) {
      assert.ok(STORY_SPEAKERS[line.speaker], `unknown speaker ${line.speaker}`);
      assert.ok(line.text.trim().length > 10);
    }
    for (const c of ch.cottages) {
      assert.ok(COTTAGE_LORE[c.id], `missing COTTAGE_LORE for ${c.id}`);
    }
  }
});

test('no cottage roof overlaps, pond encroachments, or bridge intersections exist', () => {
  for (const ch of CHAPTERS) {
    for (let i = 0; i < ch.cottages.length; i++) {
      for (let j = i + 1; j < ch.cottages.length; j++) {
        const a = ch.cottages[i];
        const b = ch.cottages[j];
        for (const [p, q] of [
          [a, b],
          [b, a],
        ]) {
          for (const sx of [-1, 1]) {
            for (const sz of [-1, 1]) {
              const wx = p.x + sx * (p.width / 2 + 0.42) * Math.cos(p.rotY) - sz * (p.depth / 2 + 0.42) * Math.sin(p.rotY);
              const wz = p.z + sx * (p.width / 2 + 0.42) * Math.sin(p.rotY) + sz * (p.depth / 2 + 0.42) * Math.cos(p.rotY);
              assert.equal(
                ptInRect(q.x, q.z, q.width / 2 + 0.42, q.depth / 2 + 0.42, q.rotY, wx, wz),
                false,
                `roof overlap between ${a.id} and ${b.id} in ${ch.id}`,
              );
            }
          }
        }
      }

      const c = ch.cottages[i];
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const wx = c.x + sx * (c.width / 2) * Math.cos(c.rotY) - sz * (c.depth / 2) * Math.sin(c.rotY);
          const wz = c.z + sx * (c.width / 2) * Math.sin(c.rotY) + sz * (c.depth / 2) * Math.cos(c.rotY);
          assert.equal(isOnFrozenPond(wx, wz), false, `${c.id} corner enters pond`);
          assert.equal(getBridgeDeckHeight(wx, wz), null, `${c.id} corner intersects bridge`);
        }
      }
    }
  }
});

test('all great spire bells stand on dry ground clear of the pond and bridge', () => {
  for (const ch of CHAPTERS) {
    for (const b of ch.bells) {
      assert.equal(isOnFrozenPond(b.x, b.z), false, `${b.id} is inside the pond`);
      assert.equal(getBridgeDeckHeight(b.x, b.z), null, `${b.id} intersects the bridge`);
      assert.ok(getTerrainHeight(b.x, b.z) >= -0.05, `${b.id} terrain is sunken`);
    }
  }
});

test('town square props and snowmen sit clear of the pond, tree base, and spawn', () => {
  const spawn = [0, 8.4];
  const props = [
    ['signpost', 4.6, -5.8, 0.26],
    ['bench_0', -5.6, 5.2, 0.75],
    ['bench_1', 5.6, 5.2, 0.75],
    ['sleigh', -6.4, -3.6, 1.05],
    ['snowman_0', 4.4, 7.6, 0.55],
    ['snowman_1', -6.6, 11.2, 0.55],
    ['snowman_2', 21.5, 22.8, 0.55],
  ];
  for (const [name, x, z, r] of props) {
    assert.equal(isOnFrozenPond(x, z), false, `${name} is on the pond`);
    assert.ok(Math.hypot(x, z) > 3.45 + r, `${name} overlaps Grand Tree`);
    assert.ok(Math.hypot(x - spawn[0], z - spawn[1]) > PHYSICS.playerRadius + r, `${name} blocks spawn`);
  }
});

test('wall and circle collision pushes player cleanly outside landmarks', () => {
  const box = {
    id: 'tower',
    x: 0,
    z: -24.5,
    halfW: 2.85,
    halfD: 2.85,
    rotY: 0,
    baseY: 2.45,
    eaveY: 11.2,
    peakY: 11.2,
    hasRoofWalk: false,
  };
  const tree = { id: 'tree', x: 0, z: 0, radius: 3.45, topY: 12 };

  const outTree = resolveWallCollisions(0.5, 0.5, 0, PHYSICS.playerRadius, [], [tree]);
  assert.ok(Math.hypot(outTree.x, outTree.z) >= 3.45 + PHYSICS.playerRadius - 0.001);

  const outTower = resolveWallCollisions(0, -24.0, 2.5, PHYSICS.playerRadius, [box], []);
  assert.ok(Math.abs(outTower.z - box.z) >= box.halfD + PHYSICS.playerRadius - 0.001);
});

test('all star ornaments are reachable from ground, bridge, roofs, or updrafts', () => {
  const maxJumpGain = (PHYSICS.jumpSpeed * PHYSICS.jumpSpeed) / (2 * PHYSICS.gravity); // ~2.55m
  const reachTolerance = 0.9 + 1.9; // Pip center height + vertical pickup radius
  const full = CHAPTERS.find((c) => c.id === 'starspire');

  for (const o of full.ornaments) {
    let supportY = getTerrainHeight(o.x, o.z);
    const bridgeY = getBridgeDeckHeight(o.x, o.z);
    if (bridgeY !== null) supportY = Math.max(supportY, bridgeY);

    for (const c of full.cottages) {
      if (ptInRect(c.x, c.z, c.width / 2 + 0.35, c.depth / 2 + 0.35, c.rotY, o.x, o.z)) {
        const surf = sampleWalkableSurface(o.x, o.z, getTerrainHeight(c.x, c.z) + c.wallHeight + c.roofHeight, [
          {
            id: c.id,
            x: c.x,
            z: c.z,
            halfW: c.width / 2,
            halfD: c.depth / 2,
            rotY: c.rotY,
            baseY: getTerrainHeight(c.x, c.z),
            eaveY: getTerrainHeight(c.x, c.z) + c.wallHeight,
            peakY: getTerrainHeight(c.x, c.z) + c.wallHeight + c.roofHeight + 0.12,
            hasRoofWalk: true,
          },
        ]);
        supportY = Math.max(supportY, surf.height);
      }
    }

    assert.ok(
      o.y <= supportY + maxJumpGain + reachTolerance,
      `ornament ${o.id} at y=${o.y} exceeds reachable height from support=${supportY.toFixed(2)}`,
    );
  }
});
