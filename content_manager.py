#!/usr/bin/env python3
"""
neTelman Portfolio Content Manager
Инструмент для экспорта, редактирования и синхронизации текстового контента сайта
"""

import json
import sys
from pathlib import Path
from typing import Any, Dict, List

class SiteContentManager:
    def __init__(self, json_path: str = "site-content.json"):
        self.json_path = Path(json_path)
        self.content = self.load_content()
    
    def load_content(self) -> Dict[str, Any]:
        """Загружает контент из JSON файла"""
        if not self.json_path.exists():
            print(f"❌ Файл {self.json_path} не найден")
            sys.exit(1)
        
        with open(self.json_path, 'r', encoding='utf-8') as f:
            return json.load(f)
    
    def save_content(self) -> None:
        """Сохраняет контент в JSON файл"""
        with open(self.json_path, 'w', encoding='utf-8') as f:
            json.dump(self.content, f, ensure_ascii=False, indent=2)
        print(f"✅ Контент сохранен в {self.json_path}")
    
    def print_structure(self, obj: Any = None, indent: int = 0) -> None:
        """Выводит структуру контента в читаемом формате"""
        if obj is None:
            obj = self.content
        
        prefix = "  " * indent
        
        if isinstance(obj, dict):
            for key, value in obj.items():
                if isinstance(value, (dict, list)):
                    print(f"{prefix}📁 {key}:")
                    self.print_structure(value, indent + 1)
                else:
                    print(f"{prefix}📝 {key}: {value}")
        elif isinstance(obj, list):
            for i, item in enumerate(obj):
                if isinstance(item, (dict, list)):
                    print(f"{prefix}[{i}]:")
                    self.print_structure(item, indent + 1)
                else:
                    print(f"{prefix}[{i}] {item}")
    
    def get_section(self, section_name: str) -> Dict[str, Any]:
        """Получает определенный раздел контента"""
        if section_name in self.content:
            return self.content[section_name]
        else:
            print(f"❌ Раздел '{section_name}' не найден")
            return {}
    
    def update_field(self, path: str, value: Any) -> bool:
        """Обновляет поле по пути (например: 'hero.main_title')"""
        keys = path.split('.')
        obj = self.content
        
        # Навигация к нужному объекту
        for key in keys[:-1]:
            if key not in obj:
                print(f"❌ Путь '{path}' не найден")
                return False
            obj = obj[key]
        
        # Обновление значения
        final_key = keys[-1]
        if final_key in obj:
            obj[final_key] = value
            print(f"✅ '{path}' обновлено на: {value}")
            return True
        else:
            print(f"❌ Ключ '{final_key}' не найден в пути '{path}'")
            return False
    
    def export_plaintext(self, output_path: str = "content_plaintext.txt") -> None:
        """Экспортирует контент в простой текстовый формат для ИИ"""
        with open(output_path, 'w', encoding='utf-8') as f:
            f.write("=" * 80 + "\n")
            f.write("neTelman Portfolio - Текстовый контент\n")
            f.write("=" * 80 + "\n\n")
            
            sections_order = [
                'navigation', 'hero', 'intro', 'video', 'dev', 
                'design', 'tech_impact', 'skills', 'contact', 'footer'
            ]
            
            for section_name in sections_order:
                if section_name in self.content:
                    section = self.content[section_name]
                    f.write(f"\n{'=' * 80}\n")
                    f.write(f"РАЗДЕЛ: {section_name.upper()}\n")
                    f.write(f"{'=' * 80}\n\n")
                    self._write_section_text(f, section, indent=0)
        
        print(f"✅ Контент экспортирован в {output_path}")
    
    def _write_section_text(self, file, obj: Any, indent: int = 0) -> None:
        """Рекурсивно записывает текст раздела"""
        prefix = "  " * indent
        
        if isinstance(obj, dict):
            for key, value in obj.items():
                if isinstance(value, str):
                    file.write(f"{prefix}{key}:\n")
                    file.write(f"{prefix}  {value}\n\n")
                elif isinstance(value, (dict, list)):
                    file.write(f"\n{prefix}{key}:\n")
                    self._write_section_text(file, value, indent + 1)
        elif isinstance(obj, list):
            for i, item in enumerate(obj):
                file.write(f"{prefix}[{i}]\n")
                if isinstance(item, dict):
                    self._write_section_text(file, item, indent + 1)
                else:
                    file.write(f"{prefix}  {item}\n")
    
    def export_markdown(self, output_path: str = "content_markdown.md") -> None:
        """Экспортирует контент в Markdown для удобного просмотра"""
        with open(output_path, 'w', encoding='utf-8') as f:
            f.write("# neTelman Portfolio - Контент\n\n")
            
            # Метаинформация
            meta = self.content.get('meta', {})
            f.write(f"**Сайт:** {meta.get('site_name', 'neTelman')}\n")
            f.write(f"**Язык:** {meta.get('language', 'ru')}\n")
            f.write(f"**Версия:** {meta.get('version', '1.0')}\n\n")
            
            # Навигация
            f.write("## 🧭 Навигация\n\n")
            nav = self.content.get('navigation', {})
            f.write(f"- **Logo:** {nav['logo']['main']} {nav['logo']['subtext']}\n")
            f.write(f"- **CTA:** {nav['cta_button']}\n\n")
            
            # Hero
            f.write("## 🎬 Hero Section\n\n")
            hero = self.content.get('hero', {})
            f.write(f"**Badge:** {hero.get('badge')}\n\n")
            f.write(f"**Main Title:** {hero.get('main_title')}\n\n")
            f.write(f"**Subtitle:** {hero.get('subtitle_text')}\n\n")
            f.write(f"**Description:** {hero.get('description')}\n\n")
            
            # Intro
            f.write("## 📖 Введение\n\n")
            intro = self.content.get('intro', {})
            f.write(f"**Label:** {intro.get('label')}\n\n")
            f.write(f"**Title:** {intro.get('title')}\n\n")
            for p in intro.get('paragraphs', []):
                f.write(f"{p.get('text', '')}\n\n")
            
            # Остальные секции
            for section_key in ['video', 'dev', 'design', 'tech_impact', 'skills', 'contact']:
                section = self.content.get(section_key, {})
                if not section:
                    continue
                
                title = section.get('title', section.get('badge', ''))
                f.write(f"## {section_key.upper()}\n\n")
                
                if 'description' in section:
                    f.write(f"{section['description']}\n\n")
                
                if 'services' in section:
                    for service in section['services']:
                        f.write(f"- **{service.get('title')}:** {service.get('description')}\n")
                    f.write("\n")
                
                if 'quote' in section:
                    f.write(f"> \"{section['quote']}\"\n\n")
        
        print(f"✅ Контент экспортирован в {output_path}")
    
    def list_all_strings(self) -> List[str]:
        """Возвращает список всех текстовых строк в контенте"""
        strings = []
        
        def collect_strings(obj):
            if isinstance(obj, str):
                strings.append(obj)
            elif isinstance(obj, dict):
                for value in obj.values():
                    collect_strings(value)
            elif isinstance(obj, list):
                for item in obj:
                    collect_strings(item)
        
        collect_strings(self.content)
        return strings


def main():
    """Главная функция"""
    manager = SiteContentManager()
    
    print("🎨 neTelman Portfolio - Content Manager\n")
    
    # Примеры использования
    print("📊 Структура контента:\n")
    manager.print_structure()
    
    print("\n" + "=" * 80 + "\n")
    
    # Экспорт в различные форматы
    print("📤 Экспорт контента...\n")
    manager.export_plaintext()
    manager.export_markdown()
    
    print("\n" + "=" * 80 + "\n")
    
    # Примеры обновления контента
    print("💡 Примеры использования:\n")
    print("1. Загрузить контент:")
    print("   manager = SiteContentManager()")
    print("   content = manager.content\n")
    
    print("2. Обновить поле:")
    print("   manager.update_field('hero.main_title', 'Новый заголовок')")
    print("   manager.save_content()\n")
    
    print("3. Получить раздел:")
    print("   design_section = manager.get_section('design')\n")
    
    print("4. Экспортировать контент:")
    print("   manager.export_plaintext('output.txt')")
    print("   manager.export_markdown('output.md')\n")
    
    print("✅ Готово! Контент загружен и экспортирован.")


if __name__ == "__main__":
    main()
