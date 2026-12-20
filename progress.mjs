import makeExam from './public/exam-data.js'
const extraIds=new Set(makeExam().items.map(q=>q.id))
const LIMIT = 1500000;
const wordLengths = [
    44,
    41,
    44,
    39,
    33,
    42,
    44,
    38
];
const map = (v)=>v !== null && typeof v === 'object' && !Array.isArray(v);
const nat = (v, max = 1e9)=>Number.isSafeInteger(v) && v >= 0 && v <= max;
function question(id) {
    if (extraIds.has(id)) return true;
    let m = /^([td])([1-9]?\d)$/.exec(id);
    if (m) return +m[2] < (m[1] === 't' ? 64 : 10);
    m = /^([bw])([1-9]?\d)_([1-9]?\d)$/.exec(id);
    if (!m) return false;
    return m[1] === 'b' ? +m[2] < 64 && +m[3] < 60 : +m[2] >= 1 && +m[2] <= 8 && +m[3] < wordLengths[+m[2] - 1];
}
export function clean(x) {
    if (!map(x) || !map(x.rec) || !Array.isArray(x.days) || !Array.isArray(x.logs) || !nat(x.last, 63)) return null;
    if (x.days.length > 30 || !x.days.every((v)=>nat(v, 30) && v > 0) || x.logs.length > 6000 || !x.logs.every((v)=>typeof v === 'string' && /^[A-Za-z]{3} [A-Za-z]{3} \d{2} \d{4}$/.test(v))) return null;
    const lessons = {}, rec = {}, activity = {};
    if (!map(x.lessons ?? {}) || !map(x.activity ?? {})) return null;
    for (const k of Object.keys(x.lessons ?? {})){
        const a = x.lessons[k];
        if (!/^(?:[0-9]|[1-5][0-9]|6[0-3])$/.test(k) || !map(a) || !nat(a.round, 999999999) || !a.round || !Array.isArray(a.order) || a.order.length !== 60 || new Set(a.order).size !== 60 || !a.order.every((i)=>nat(i, 59)) || !Array.isArray(a.answers) || a.answers.length > 10 || !a.answers.every((i)=>nat(i, 2))) return null;
        lessons[k] = {
            round: a.round,
            order: a.order,
            answers: a.answers
        };
    }
    let correct = 0, missed = 0;
    for (const k of Object.keys(x.rec)){
        const a = x.rec[k];
        if (!question(k) || !map(a) || !nat(a.hits) || !nat(a.total) || !nat(a.miss) || !nat(a.streak) || !nat(a.time, 9e15) || a.total !== a.miss + a.hits || typeof a.wrong !== 'string' || a.wrong.length > 140 || typeof a.arch !== 'boolean') return null;
        const { total, hits, miss, streak, time, wrong, arch } = a;
        rec[k] = {
            total,
            hits,
            miss,
            streak,
            time,
            wrong,
            arch
        };
        correct += hits;
        missed += miss;
    }
    if (Object.keys(x.activity ?? {}).length > 6000) return null;
    for (const k of Object.keys(x.activity ?? {})){
        const a = x.activity[k];
        if (!/^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12][0-9]|3[01])$/.test(k) || !map(a) || !nat(a.n) || !nat(a.ok, a.n)) return null;
        correct -= a.ok;
        missed -= a.n - a.ok;
        activity[k] = {
            n: a.n,
            ok: a.ok
        };
    }
    if (correct < 0 || missed < 0) return null;
    return {
        last: x.last,
        rec,
        lessons,
        activity,
        logs: [
            ...new Set(x.logs)
        ],
        days: [
            ...new Set(x.days)
        ]
    };
}
function json(x, status = 200) {
    return Response.json(x, {
        status,
        headers: {
            'Cache-Control': 'private, no-store, max-age=0',
            'Vary': 'Cookie',
            'X-Content-Type-Options': 'nosniff'
        }
    });
}
export async function studyApi(req, user, db) {
    const read = req.method === 'GET';
    if (!read && req.method !== 'PUT') return json({
        error: 'method'
    }, 405);
    if (!user?.userId) return read ? json({
        signedIn: false
    }) : json({
        error: 'login'
    }, 401);
    if (!db) return json({
        error: 'unavailable'
    }, 503);
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('shici-8-v3:' + user.userId));
    const owner = Array.from(new Uint8Array(bytes), (b)=>b.toString(16).padStart(2, '0')).join('');
    const account = owner.slice(0, 24);
    const load = ()=>db.prepare('SELECT revision,state,updated_at,request_id FROM study_progress WHERE owner=?').bind(owner).first();
    try {
        if (read) {
            const row = await load();
            const name = user.displayName.includes('@') ? user.displayName.slice(0, 2) + '***' : user.displayName.slice(0, 24);
            return json({
                signedIn: true,
                account,
                name,
                rev: row?.revision ?? 0,
                at: row?.updated_at ?? 0,
                state: row ? JSON.parse(row.state) : null,
                mutation: row?.request_id ?? ''
            });
        }
        const site = req.headers.get('sec-fetch-site');
        if (site && site !== 'same-origin' || !/^application\/json(?:;|$)/i.test(req.headers.get('content-type') || '') || req.headers.get('x-study-account') !== account) return json({
            error: 'session'
        }, 403);
        if (Number(req.headers.get('content-length')) > LIMIT) return json({
            error: 'size'
        }, 413);
        const raw = await req.text();
        if (raw.length > LIMIT || new TextEncoder().encode(raw).length > LIMIT) return json({
            error: 'size'
        }, 413);
        let payload;
        try {
            payload = JSON.parse(raw);
        } catch  {
            return json({
                error: 'format'
            }, 400);
        }
        if (!map(payload) || !nat(payload.rev) || typeof payload.mutation !== 'string' || !/^[a-f0-9-]{36}$/.test(payload.mutation)) return json({
            error: 'parameters'
        }, 400);
        const state = clean(payload.state);
        if (!state) return json({
            error: 'state'
        }, 422);
        const at = Date.now(), { rev, mutation } = payload, data = JSON.stringify(state);
        const result = rev === 0 ? await db.prepare('INSERT INTO study_progress(owner,revision,state,updated_at,request_id) VALUES(?,1,?,?,?) ON CONFLICT(owner) DO NOTHING').bind(owner, data, at, mutation).run() : await db.prepare('UPDATE study_progress SET revision=revision+1,state=?,updated_at=?,request_id=? WHERE owner=? AND revision=?').bind(data, at, mutation, owner, rev).run();
        if (result.meta.changes === 1) return json({
            rev: rev + 1,
            at,
            mutation
        });
        const current = await load();
        if (current && current.request_id === mutation && current.revision === rev + 1 && current.state === data) return json({
            rev: current.revision,
            at: current.updated_at,
            mutation
        });
        return json({
            error: 'conflict',
            rev: current?.revision ?? 0
        }, 409);
    } catch  {
        return json({
            error: 'unavailable'
        }, 503);
    }
}
