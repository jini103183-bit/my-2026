#!/usr/bin/env node
// 관리 화면(/admin)과 같은 API(/api/admin/results)로 DB를 등록·수정·삭제한다.
// 에이전트 스킬 .claude/skills/db-admin 이 이 스크립트를 쓴다.
//
//   node scripts/admin-db.mjs list [검색어]
//   node scripts/admin-db.mjs get <shareCode>
//   node scripts/admin-db.mjs create --nickname 이름 [--expires 2027-01-31]
//   node scripts/admin-db.mjs update <shareCode> [--nickname 이름] [--expires 날짜] [--note 질문번호=한마디 ...]
//   node scripts/admin-db.mjs delete <shareCode> --yes
//
// 환경 변수: ADMIN_BASE_URL (기본 http://localhost:3000), ADMIN_TOKEN (배포된 곳에서는 필요)

const base = (process.env.ADMIN_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const [cmd, ...rest] = process.argv.slice(2);

function flags(args) {
  const out = { _: [], note: [] };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--yes") out.yes = true;
    else if (a.startsWith("--")) {
      const k = a.slice(2);
      const v = args[++i];
      if (v === undefined) fail(`--${k} 뒤에 값이 없어요.`);
      if (k === "note") out.note.push(v);
      else out[k] = v;
    } else out._.push(a);
  }
  return out;
}

function fail(msg) {
  console.error(`오류: ${msg}`);
  process.exit(1);
}

async function call(method, path, body) {
  const headers = { "content-type": "application/json" };
  if (process.env.ADMIN_TOKEN) headers["x-admin-token"] = process.env.ADMIN_TOKEN;
  let res;
  try {
    res = await fetch(`${base}/api/admin/results${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    fail(`${base} 에 연결하지 못했어요. 개발 서버(npm run dev)가 켜져 있는지 확인해 주세요.`);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) fail(`${res.status} ${data.message ?? data.error ?? ""}${data.fields ? " " + JSON.stringify(data.fields) : ""}`);
  return data;
}

// 화면과 같게: 날짜만 주면 그날 서울 23:59:59 까지 보관
const toDate = (v) => {
  if (!v) return undefined;
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(v) ? `${v}T23:59:59+09:00` : v);
  if (Number.isNaN(d.getTime())) fail(`날짜를 2027-01-31 모양으로 적어 주세요: ${v}`);
  return d.toISOString();
};
const f = flags(rest);

switch (cmd) {
  case "list":
    console.log(JSON.stringify((await call("GET", f._[0] ? `?q=${encodeURIComponent(f._[0])}` : "")).items, null, 2));
    break;
  case "get":
    if (!f._[0]) fail("shareCode를 적어 주세요.");
    console.log(JSON.stringify((await call("GET", `/${f._[0]}`)).item, null, 2));
    break;
  case "create":
    if (!f.nickname) fail("--nickname 이 필요해요.");
    console.log(JSON.stringify((await call("POST", "", { nickname: f.nickname, expiresAt: toDate(f.expires) })).item, null, 2));
    break;
  case "update": {
    if (!f._[0]) fail("shareCode를 적어 주세요.");
    const notes = {};
    for (const n of f.note) {
      const i = n.indexOf("=");
      if (i < 1) fail(`--note 는 질문번호=한마디 모양이어야 해요: ${n}`);
      notes[n.slice(0, i)] = n.slice(i + 1);
    }
    const body = { nickname: f.nickname, expiresAt: toDate(f.expires), notes: f.note.length ? notes : undefined };
    console.log(JSON.stringify((await call("PATCH", `/${f._[0]}`, body)).item, null, 2));
    break;
  }
  case "delete":
    if (!f._[0]) fail("shareCode를 적어 주세요.");
    if (!f.yes) fail("지우면 되돌릴 수 없어요. 확인했으면 --yes 를 붙여 주세요.");
    await call("DELETE", `/${f._[0]}`);
    console.log(JSON.stringify({ deleted: f._[0] }));
    break;
  default:
    fail("명령: list | get | create | update | delete");
}
