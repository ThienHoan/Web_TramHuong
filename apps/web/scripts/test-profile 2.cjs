const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
function runtime(response = { success: true }) {
  const calls = [],
    cache = new Map();
  function load(file) {
    if (cache.has(file)) return cache.get(file);
    const exports = {};
    cache.set(file, exports);
    vm.runInNewContext(
      ts.transpileModule(fs.readFileSync(file, "utf8"), {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
        },
      }).outputText,
      {
        exports,
        console,
        URL,
        FormData,
        AbortSignal,
        process: { env: { NEXT_PUBLIC_API_URL: "https://api.test" } },
        fetch: async (url, options) => {
          calls.push({ url, options });
          return new Response(JSON.stringify(response));
        },
        require: (name) => load(path.resolve(path.dirname(file), name) + ".ts"),
      },
    );
    return exports;
  }
  return {
    load: (file) => load(path.resolve(__dirname, "../src", file)),
    calls,
  };
}
const profile = runtime().load("lib/profile.ts");
test("personal details can be validated and saved without an address", () => {
  assert.deepEqual(
    Object.keys(
      profile.validatePersonal({
        full_name: "Nguyễn Minh Anh",
        phone_number: "",
      }),
    ),
    [],
  );
  assert.equal(
    profile.validatePersonal({ full_name: " ", phone_number: "090" }).full_name,
    "required",
  );
  assert.equal(
    profile.validatePersonal({ full_name: "Anh", phone_number: "090" })
      .phone_number,
    "phone",
  );
  assert.equal(
    profile.validatePersonal({
      full_name: "Anh",
      phone_number: "+84 (900) 123-456",
    }).phone_number,
    undefined,
  );
});
test("separate drafts and trimming do not overwrite saved address or contact values", () => {
  const saved = {
    full_name: "Anh",
    phone_number: "0900123456",
    province: "Thừa Thiên Huế",
    district: "Thành phố Huế",
    ward: "Phường Phú Hội",
    street_address: "12 Lê Lợi",
  };
  const personal = profile.personalDetails(saved),
    address = profile.deliveryAddress(saved);
  assert.equal(
    profile.fieldsChanged({ ...personal, full_name: "  Anh " }, personal),
    false,
  );
  assert.equal(
    profile.fieldsChanged({ ...personal, full_name: "Minh Anh" }, personal),
    true,
  );
  assert.equal(
    profile.fieldsChanged(address, profile.deliveryAddress(saved)),
    false,
  );
  assert.equal(profile.trimFields(address).district, "Thành phố Huế");
  assert.equal("province" in personal, false);
  assert.equal("full_name" in address, false);
});
test("incomplete addresses are rejected independently", () => {
  const errors = profile.validateAddress({
    province: "",
    ward: "",
    district: "",
    street_address: "12 Lê Lợi",
  });
  assert.equal(errors.province, "required");
  assert.equal(errors.ward, "required");
  assert.equal(errors.street_address, undefined);
});
test("avatar input rejects empty files, oversized photos and SVG", () => {
  assert.equal(
    profile.avatarFileError({ type: "image/png", size: 2 * 1024 * 1024 }),
    null,
  );
  assert.equal(
    profile.avatarFileError({ type: "image/png", size: 2 * 1024 * 1024 + 1 }),
    "size",
  );
  assert.equal(profile.avatarFileError({ type: "image/png", size: 0 }), "size");
  assert.equal(
    profile.avatarFileError({ type: "image/svg+xml", size: 50 }),
    "type",
  );
});
test("profile PATCH only sends the requested section and keeps bearer authentication", async () => {
  const app = runtime(),
    http = app.load("services/base-http.ts"),
    service = app.load("services/auth-service.ts").authService;
  http.setAccessToken("fixture-token");
  await service.updateProfile({ full_name: "Anh", phone_number: "" });
  assert.equal(app.calls[0].url, "https://api.test/api/users/profile");
  assert.equal(
    app.calls[0].options.headers.Authorization,
    "Bearer fixture-token",
  );
  assert.deepEqual(JSON.parse(app.calls[0].options.body), {
    full_name: "Anh",
    phone_number: "",
  });
});
test("avatar upload uses multipart without a JSON content-type and owner is never sent by the browser", async () => {
  const app = runtime({ avatar_url: "https://images.test/avatar.webp" });
  app.load("services/base-http.ts").setAccessToken("fixture-token");
  const service = app.load("services/auth-service.ts").authService;
  await service.uploadAvatar(
    new File(["photo"], "avatar.png", { type: "image/png" }),
  );
  assert.equal(app.calls[0].url, "https://api.test/api/users/profile/avatar");
  assert.equal(
    app.calls[0].options.headers.Authorization,
    "Bearer fixture-token",
  );
  assert.equal(app.calls[0].options.headers["Content-Type"], undefined);
  assert.deepEqual([...app.calls[0].options.body.keys()], ["file"]);
  await service.removeAvatar();
  assert.equal(app.calls[1].options.method, "DELETE");
  assert.equal(app.calls[1].options.body, undefined);
});

test('an unsuccessful profile response is not reported as saved', async () => {
  const app = runtime({ success: false });
  await assert.rejects(app.load('services/auth-service.ts').authService.updateProfile({ full_name: 'Anh' }), /failed/);
});
