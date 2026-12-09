# Scratch only: makes movement_eased.rs's check() write each group's trace to $EASED_DUMP/<group>.txt and print its
# differing printed lines instead of panicking, so every group of every test is seen in one run.
import sys
path = sys.argv[1]
src = open(path).read()
old_head = "fn check(group: &str, lines: &[String], cases: &[(u32, u32, u64)]) {\n    let mut at = 0_usize;"
new_head = ("fn check(group: &str, lines: &[String], cases: &[(u32, u32, u64)]) {\n"
            "    if let Ok(dir) = std::env::var(\"EASED_DUMP\") {\n"
            "        let name: String = group.chars().map(|c| if c.is_ascii_alphanumeric() { c } else { '_' }).collect();\n"
            "        std::fs::write(format!(\"{dir}/{name}.txt\"), lines.concat()).expect(\"dump\");\n"
            "    }\n"
            "    let mut at = 0_usize;")
assert src.count(old_head) == 1
src = src.replace(old_head, new_head)
old_assert = """    assert!(
        differ.is_empty(),
        "{group}: C5's trace differs from the prototype's on {} printed lines, {differ:?}; C5's trace of the first:\\n{first}",
        differ.len()
    );
    assert_eq!(
        at,
        lines.len(),
        "{group}: C5 wrote {} trace lines, the printed cases hold {at}",
        lines.len()
    );"""
new_assert = """    let _ = &first;
    eprintln!("CHECK {group}: differ {} of {} printed; trace lines {} vs cases {at}; {differ:?}", differ.len(), cases.len(), lines.len());"""
assert src.count(old_assert) == 1, "assert block"
src = src.replace(old_assert, new_assert)
open(path, "w").write(src)
print("ok")
