/**
 * Tests on the reusable deploy workflow (02-§9.13, 02-§9.14, 02-§9.16, 03-§8.10).
 *
 * A workflow cannot run in a unit test, so these read the YAML and pin the parts that
 * carry a requirement: when the webhotel leg exists, how the transfer is made, and that
 * a failed transfer does not stop GitHub Pages.
 */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { before, describe, test } from "node:test";
import { parse } from "yaml";
import { ROOT } from "./build-site.ts";

interface Step {
  name?: string;
  if?: string;
  run?: string;
  env?: Record<string, string>;
  with?: Record<string, unknown>;
  uses?: string;
}
interface Job {
  if?: string;
  needs?: string | string[];
  strategy?: { "fail-fast"?: boolean; matrix?: { target?: string } };
  steps?: Step[];
}
interface Workflow {
  on: { workflow_call: { secrets?: Record<string, { required?: boolean }> } };
  jobs: Record<string, Job>;
}

let workflow: Workflow;
let build: Job;

before(async () => {
  workflow = parse(await readFile(path.join(ROOT, ".github", "workflows", "deploy.yml"), "utf8")) as Workflow;
  build = workflow.jobs.build;
});

function step(name: string): Step {
  const found = build.steps?.find((candidate) => candidate.name === name);
  assert.ok(found, `steget "${name}" saknas i deploy.yml`);
  return found;
}

describe("deploy till webbhotellet (02-§9.13)", () => {
  test("benet webhotel finns bara när WEBHOTEL_HOST är satt", () => {
    const target = build.strategy?.matrix?.target ?? "";
    assert.match(target, /vars\.WEBHOTEL_HOST/);
    assert.match(target, /\["pages","webhotel"\]/);
    assert.match(target, /\["pages"\]/);
  });

  test("bas-sökvägen kommer från configure-pages bara i benet pages", () => {
    assert.equal(step("Configure Pages").if, "matrix.target == 'pages'");
    const base = step("Choose the base path");
    assert.match(base.run ?? "", /pages/);
    for (const name of ["Build QA", "Build production from main", "Build production from the tag with main's content"]) {
      assert.match(step(name).env?.BASE_PATH ?? "", /steps\.base\.outputs\.path/, `${name} läser inte den valda bas-sökvägen`);
    }
  });

  test("Pages-artefakten laddas bara upp i benet pages", () => {
    assert.equal(step("Upload artifact").if, "matrix.target == 'pages'");
  });
});

describe("överföringen (02-§9.14)", () => {
  test("rsync över SSH med fastlåst värdnyckel och utan lösenord", () => {
    const transfer = step("Send the site to the webhotel");
    assert.equal(transfer.if, "matrix.target == 'webhotel'");
    const run = transfer.run ?? "";
    assert.match(run, /\brsync\b/);
    assert.match(run, /StrictHostKeyChecking=yes/);
    assert.match(run, /BatchMode=yes/);
    assert.match(run, /UserKnownHostsFile=/);
    assert.doesNotMatch(run, /sshpass|ftp|password/i);
    assert.equal(transfer.env?.SSH_KEY, "${{ secrets.WEBHOTEL_SSH_KEY }}");
  });

  test("borttagna filer tas bort på servern, utom .well-known", () => {
    const run = step("Send the site to the webhotel").run ?? "";
    assert.match(run, /--delete-after/);
    assert.match(run, /--delay-updates/);
    assert.match(run, /--exclude=\/\.well-known\//);
  });

  test("nyckeln är en frivillig hemlighet i det återanvändbara flödet", () => {
    assert.equal(workflow.on.workflow_call.secrets?.WEBHOTEL_SSH_KEY?.required, false);
  });
});

describe("Pages påverkas inte av webbhotellet (02-§9.16)", () => {
  test("benen fäller inte varandra, och Pages-deployen kör även när webbhotellet fallerat", () => {
    assert.equal(build.strategy?.["fail-fast"], false);
    const deploy = workflow.jobs.deploy;
    assert.equal(deploy.needs, "build");
    assert.match(deploy.if ?? "", /!cancelled\(\)/);
  });
});
