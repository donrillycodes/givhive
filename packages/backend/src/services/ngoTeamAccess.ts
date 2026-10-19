import db from '../config/database';
import { AppError } from '../middleware/error';

// A global NGO role is not permission to view or manage another NGO's team.
export async function assertNGOTeamAccess(ngoId: string, requesterId: string, manage = false) {
  const requester = await db.user.findUnique({ where: { id: requesterId } });
  if (!requester?.isActive) throw new AppError('Access denied', 403);
  const ngo = await db.nGO.findUnique({ where: { id: ngoId } });
  if (!ngo) throw new AppError('NGO not found', 404);
  if (requester.role === 'SUPER_ADMIN') return;
  if (!manage && requester.role === 'ADMIN' && requester.canManageUsers) return;
  if (requester.role !== 'NGO') throw new AppError('Access denied', 403);
  if (ngo.managerId === requesterId) return;
  const membership = await db.nGOMember.findUnique({
    where: { ngoId_userId: { ngoId, userId: requesterId } },
  });
  if (membership?.status !== 'ACTIVE' || (manage && !membership.canManageMembers)) {
    throw new AppError('You do not have permission to access this NGO team', 403);
  }
}
