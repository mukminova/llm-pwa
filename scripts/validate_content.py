#!/usr/bin/env python3
"""Валидатор учебного контента PWA «LLM-инженер».

Запуск: python3 scripts/validate_content.py
Проверяет манифест курса (100 обязательных элементов, 19 200 минут) и целостность
опубликованных модулей: уникальность ID, отсутствие циклов в зависимостях, ссылки,
правильные варианты ответов, полноту пакетов.
"""

import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT = os.path.join(ROOT, "public", "content")
COURSE_PATH = os.path.join(CONTENT, "course.json")

EXPECTED_MODULES = 20
EXPECTED_ITEMS = 100
EXPECTED_MINUTES = 19200
MODULE_MINUTES = 960
KINDS = ("lesson", "lab", "test")
ITEM_MINUTES = {"lesson": 120, "lab": 480, "test": 120}


def fail(path, message):
    print(f"ERROR {path}: {message}")
    raise SystemExit(1)


def load_json(path):
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except json.JSONDecodeError as exc:
        fail(path, f"невалидный JSON: {exc}")
    except OSError as exc:
        fail(path, f"не удалось прочитать: {exc}")


def check_manifest(course):
    if course.get("schemaVersion") != 1:
        fail("course.json", "schemaVersion должен быть 1")
    if not course.get("courseVersion"):
        fail("course.json", "отсутствует courseVersion")

    modules = course.get("modules")
    if not isinstance(modules, list) or len(modules) != EXPECTED_MODULES:
        fail("course.json", f"ожидается {EXPECTED_MODULES} модулей, получено {len(modules) if isinstance(modules, list) else 'не список'}")

    ids = set()
    item_ids = set()
    total_items = 0
    total_minutes = 0

    for index, module in enumerate(modules, start=1):
        mid = module.get("id")
        path = f"course.json.modules[{index - 1}]"
        if not isinstance(mid, str) or not mid:
            fail(path, "отсутствует или пустой id")
        if mid in ids:
            fail(path, f"дублирующийся id модуля: {mid}")
        ids.add(mid)

        if module.get("number") != index:
            fail(f"{path}.number", f"ожидается {index}, получено {module.get('number')}")
        if module.get("minutes") != MODULE_MINUTES:
            fail(f"{path}.minutes", f"ожидается {MODULE_MINUTES}, получено {module.get('minutes')}")
        if not isinstance(module.get("weeks"), list) or len(module["weeks"]) != 2:
            fail(f"{path}.weeks", "weeks должен быть списком из двух чисел")
        if not isinstance(module.get("published"), bool):
            fail(f"{path}.published", "published должен быть boolean")

        items = module.get("items")
        if not isinstance(items, list) or len(items) != 5:
            fail(f"{path}.items", "ожидается ровно 5 элементов")

        kinds_seen = []
        module_item_minutes = 0
        for j, item in enumerate(items):
            ipath = f"{path}.items[{j}]"
            iid = item.get("id")
            if not isinstance(iid, str) or not iid:
                fail(ipath, "отсутствует или пустой id")
            if not iid.startswith(mid + "-"):
                fail(ipath, f"id {iid} не начинается с префикса модуля {mid}-")
            if iid in item_ids:
                fail(ipath, f"дублирующийся id элемента: {iid}")
            item_ids.add(iid)

            if item.get("kind") not in KINDS:
                fail(ipath, f"неизвестный kind: {item.get('kind')}")
            kinds_seen.append(item["kind"])
            if item.get("required") is not True:
                fail(ipath, "required должен быть true")
            expected_minutes = ITEM_MINUTES[item["kind"]]
            if item.get("minutes") != expected_minutes:
                fail(ipath, f"ожидается {expected_minutes} минут, получено {item.get('minutes')}")
            module_item_minutes += item["minutes"]

            if module["published"]:
                if not item.get("contentPath"):
                    fail(ipath, "опубликованный элемент требует contentPath")
            else:
                if item.get("contentPath") is not None:
                    fail(ipath, "неопубликованный элемент должен иметь contentPath: null")

        if kinds_seen != ["lesson", "lesson", "lesson", "lab", "test"]:
            fail(f"{path}.items", "порядок должен быть: lesson, lesson, lesson, lab, test")
        if module_item_minutes != MODULE_MINUTES:
            fail(f"{path}.items", f"сумма минут модуля {module_item_minutes} != {MODULE_MINUTES}")

        for prereq in module.get("prerequisites", []):
            if prereq not in ids or prereq == mid:
                fail(f"{path}.prerequisites", f"неизвестная или циклическая зависимость: {prereq}")

        total_items += len(items)
        total_minutes += module["minutes"]

    if total_items != EXPECTED_ITEMS:
        fail("course.json", f"ожидается {EXPECTED_ITEMS} элементов, получено {total_items}")
    if total_minutes != EXPECTED_MINUTES:
        fail("course.json", f"ожидается {EXPECTED_MINUTES} минут, получено {total_minutes}")

    return modules


def check_cycle(modules):
    by_id = {m["id"]: m for m in modules}
    visiting = set()
    visited = set()

    def visit(mid):
        if mid in visiting:
            fail(f"course.json.{mid}", "обнаружен цикл в зависимостях")
        if mid in visited:
            return
        visiting.add(mid)
        for prereq in by_id[mid].get("prerequisites", []):
            visit(prereq)
        visiting.remove(mid)
        visited.add(mid)

    for mid in by_id:
        visit(mid)


def check_lesson(lesson_path, item):
    data = load_json(lesson_path)
    if data.get("id") != item["id"]:
        fail(lesson_path, f"id урока {data.get('id')} != {item['id']}")
    if data.get("kind") != "lesson":
        fail(lesson_path, "kind должен быть lesson")
    if not data.get("markdownPath"):
        fail(lesson_path, "отсутствует markdownPath")
    md_path = os.path.join(os.path.dirname(lesson_path), data["markdownPath"])
    if not os.path.isfile(md_path):
        fail(lesson_path, f"не найден файл Markdown: {md_path}")
    exercise = data.get("exercise")
    if not isinstance(exercise, dict):
        fail(lesson_path, "отсутствует exercise")
    check_options(lesson_path + ".exercise", exercise)
    questions = data.get("questions")
    if not isinstance(questions, list) or not (2 <= len(questions) <= 3):
        fail(lesson_path, "ожидается 2–3 вопроса в lessons")
    for idx, question in enumerate(questions):
        check_options(f"{lesson_path}.questions[{idx}]", question)


def check_test(test_path, item):
    data = load_json(test_path)
    if data.get("id") != item["id"]:
        fail(test_path, f"id теста {data.get('id')} != {item['id']}")
    if data.get("kind") != "test":
        fail(test_path, "kind должен быть test")
    questions = data.get("questions")
    if not isinstance(questions, list) or len(questions) < 5:
        fail(test_path, "итоговый тест требует минимум 5 вопросов")
    for idx, question in enumerate(questions):
        check_options(f"{test_path}.questions[{idx}]", question, require_explanations=True)


def check_lab(lab_path, item):
    data = load_json(lab_path)
    if data.get("id") != item["id"]:
        fail(lab_path, f"id лабораторной {data.get('id')} != {item['id']}")
    if data.get("kind") != "lab":
        fail(lab_path, "kind должен быть lab")
    if not data.get("markdownPath"):
        fail(lab_path, "отсутствует markdownPath")
    md_path = os.path.join(os.path.dirname(lab_path), data["markdownPath"])
    if not os.path.isfile(md_path):
        fail(lab_path, f"не найден файл Markdown: {md_path}")
    files = data.get("files")
    if not isinstance(files, list) or not files:
        fail(lab_path, "отсутствует список files")
    for f in files:
        fpath = os.path.join(os.path.dirname(lab_path), f["path"])
        if not os.path.isfile(fpath):
            fail(lab_path, f"не найден файл лабораторной: {f['path']}")
    if not isinstance(data.get("rubric"), list) or not data["rubric"]:
        fail(lab_path, "отсутствует rubric")
    ref = data.get("referencePath")
    if ref:
        rpath = os.path.join(os.path.dirname(lab_path), ref)
        if not os.path.isfile(rpath):
            fail(lab_path, f"не найден эталон: {ref}")


def check_options(path, question, require_explanations=False):
    options = question.get("options")
    if not isinstance(options, list) or len(options) < 2:
        fail(path, "нужно минимум 2 варианта ответа")
    correct = question.get("correctIndex")
    if not isinstance(correct, int) or correct < 0 or correct >= len(options):
        fail(path, f"correctIndex {correct} вне диапазона 0..{len(options) - 1}")
    if require_explanations:
        for index, opt in enumerate(options):
            if not isinstance(opt, dict) or not isinstance(opt.get("text"), str) or not opt["text"].strip():
                fail(path, f"вариант {index} должен быть объектом с непустым text")
            if not isinstance(opt.get("explanation"), str) or not opt["explanation"].strip():
                fail(path, f"для варианта {index} нужна непустая explanation")
    else:
        for opt in options:
            text = opt.get("text") if isinstance(opt, dict) else opt
            if not isinstance(text, str) or not text.strip():
                fail(path, "пустой текст варианта ответа")


def main():
    course = load_json(COURSE_PATH)
    modules = check_manifest(course)
    check_cycle(modules)

    published = 0
    for module in modules:
        if not module["published"]:
            continue
        published += 1
        mod_dir = os.path.join(CONTENT, "modules", module["id"])
        if not os.path.isdir(mod_dir):
            fail(f"content/modules/{module['id']}", "каталог модуля не найден")
        for item in module["items"]:
            item_path = os.path.join(mod_dir, item["contentPath"])
            if item["kind"] == "lesson":
                check_lesson(item_path, item)
            elif item["kind"] == "test":
                check_test(item_path, item)
            elif item["kind"] == "lab":
                check_lab(item_path, item)

    print(f"OK: {len(modules)} модулей, {EXPECTED_ITEMS} элементов, {EXPECTED_MINUTES} минут, опубликовано {published} из {len(modules)}")


if __name__ == "__main__":
    main()

