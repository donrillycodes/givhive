const { test } = require('node:test');
const assert = require('node:assert/strict');
function stub(path, value) {
  const id = require.resolve(path);
  require.cache[id] = { id, filename: id, loaded: true, exports: { __esModule: true, default: value } };
}
const users = new Map([
  ['owner', { id: 'owner', isActive: true, role: 'NGO' }],
  ['staff', { id: 'staff', isActive: true, role: 'NGO' }],
  ['other', { id: 'other', isActive: true, role: 'NGO' }],
  ['delegate', { id: 'delegate', isActive: true, role: 'NGO' }],
]);
const ngo = { id: 'ngo', name: 'Community group', managerId: 'owner', status: 'APPROVED' };
const members = new Map([
  ['owner', { id: 'owner-membership', userId: 'owner', ngoId: 'ngo', status: 'ACTIVE', role: 'OWNER', canManageMembers: true }],
  ['staff', { id: 'staff-membership', userId: 'staff', ngoId: 'ngo', status: 'ACTIVE', role: 'STAFF', canManageMembers: false }],
  ['delegate', { id: 'delegate-membership', userId: 'delegate', ngoId: 'ngo', status: 'ACTIVE', role: 'MANAGER', canManageMembers: true }],
]);
let createdInvite;
const db = {
  user: { async findUnique({ where }) { return users.get(where.id) ?? null; } },
  nGO: { async findUnique({ where }) { return where.id === 'ngo' ? ngo : null; } },
  nGOMember: {
    async findUnique({ where }) { return where.ngoId_userId ? members.get(where.ngoId_userId.userId) ?? null : [...members.values()].find(m => m.id === where.id) ?? null; },
    async findMany() { return [...members.values()].filter(m => m.status === 'ACTIVE'); },
    async update({ where, data }) { const m = [...members.values()].find(m => m.id === where.id); Object.assign(m, data); return m; },
    async findFirst({where}) { return [...members.values()].find(m=>m.userId===where.userId && m.status===where.status) ?? null; },
  },
  invitation: { async findFirst() { return null; }, async create({ data }) { createdInvite = data; return { id: 'invite', ...data }; } },
};
stub('../dist/config/database', db);
stub('../dist/config/firebase', {});
stub('../dist/utils/logger', { info() {}, warn() {}, error() {} });
stub('../dist/services/email.service', { async sendNGOMemberInvite() {} });
const { NGOService } = require('../dist/services/ngo.service');
const { InvitationService } = require('../dist/services/invitation.service');
const { NGOController } = require('../dist/controllers/ngo.controller');
const service = new NGOService();
const invitations = new InvitationService();
const controller = new NGOController();
const forbidden = error => error.statusCode === 403;

test('NGO team membership and invitation permissions protect the organisation', async () => {
  await assert.rejects(service.getNGOMembers('ngo', 'other'), forbidden);
  await assert.rejects(service.removeMember('ngo', 'staff-membership', 'other'), forbidden);
  await assert.rejects(invitations.createNGOInvitation({ ngoId: 'ngo', email: 'new@example.org', memberRole: 'STAFF', invitedById: 'other' }), forbidden);
  await assert.rejects(service.removeMember('ngo', 'delegate-membership', 'staff'), forbidden);
  assert.equal((await service.getNGOMembers('ngo', 'staff')).length, 3);
  await assert.rejects(service.removeMember('ngo', 'owner-membership', 'delegate'), forbidden);
  assert.equal(members.get('owner').status, 'ACTIVE');
  const response = { status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
  let failure;
  await controller.inviteMember({params:{id:'ngo'}, user:users.get('owner'), body:{ email:'new@example.org', role:'STAFF', permissions:{canPostNeeds:false,canPostUpdates:false,canManagePledges:false,canViewDonations:false,canManageMembers:false} }}, response, err => { failure=err; });
  if(failure) throw failure;
  assert.equal(response.code,201);
  assert.equal(createdInvite.permissions.canPostNeeds,false); // previously ignored by controller
  assert.equal(createdInvite.permissions.canManageMembers,false);
  await assert.rejects(invitations.createNGOInvitation({ngoId:'ngo',email:'new@example.org',memberRole:'OWNER',invitedById:'owner'}), error=>error.statusCode===400);
  await assert.rejects(invitations.createNGOInvitation({ngoId:'ngo',email:'new@example.org',memberRole:'STAFF',invitedById:'owner',permissions:{canManageMembers:'yes'}}), error=>error.statusCode===400);
  const dashboardResponse = { status(code) { this.code=code; return this; }, json(body) { this.body=body; return this; } };
  // Use the real controller with a stubbed dashboard response: active invitees
  // must resolve their membership NGO rather than being told to register again.
  const singleton = require('../dist/services/ngo.service').default;
  const originalSingleton = singleton.getNGODashboard;
  singleton.getNGODashboard = async id => ({ngo:{id}});
  try {
    failure=undefined;
    await controller.getNGODashboard({user:users.get('staff')}, dashboardResponse, err=>{failure=err;});
    if(failure) throw failure;
    assert.equal(dashboardResponse.body.data.ngo.id,'ngo');
  } finally { singleton.getNGODashboard = originalSingleton; }
  await service.removeMember('ngo', 'staff-membership', 'owner');
  assert.equal(members.get('staff').status,'REMOVED');
  await assert.rejects(service.getNGOMembers('ngo','staff'),forbidden);
  const removedResponse = { status(code) { this.code=code; return this; }, json(body) { this.body=body; return this; } };
  await controller.getNGODashboard({user:users.get('staff')}, removedResponse, err=>{throw err;});
  assert.equal(removedResponse.code,404);
  assert.equal(ngo.managerId,'owner');
  assert.equal(ngo.status,'APPROVED');
});
