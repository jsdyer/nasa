import {test} from 'node:test';
import assert from 'node:assert/strict';
import {regions, seasons, validDay, scene} from '../web/canada.mjs';

test('one starting view per province and territory, aligned images and map links',()=>{
  assert.deepEqual(regions.map(r=>r[0]).sort(),'ab bc mb nb nl ns nt nu on pe qc sk yt'.split(' '));
  for(const region of regions){
    const boxes=seasons.map(day=>{
      const {image,map}=scene(region,day);
      const q=new URL(image).searchParams, m=new URL(map).searchParams;
      assert.equal(q.get('TIME'),day);
      assert.equal(m.get('t'),day);
      assert.equal(q.get('LAYERS'),m.get('l'));
      assert.equal(q.get('BBOX'),m.get('v'));
      const [w,s,e,n]=q.get('BBOX').split(',').map(Number);
      assert.ok(w<region[3] && region[3]<e && s<region[2] && region[2]<n);
      return q.get('BBOX');
    });
    assert.equal(boxes[0],boxes[1]);
  }
});

test('shared dates must be real calendar days within the imagery period',()=>{
  const today='2025-07-12';
  for(const d of ['2000-02-24','2024-02-29',today]) assert.ok(validDay(d,today));
  for(const d of ['2000-02-23','2025-02-29','2025-07-13',null,'']) assert.ok(!validDay(d,today));
});
