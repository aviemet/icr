# -*- encoding: utf-8 -*-
# stub: rails-settings-cached 2.10.0 ruby lib

Gem::Specification.new do |s|
  s.name = "rails-settings-cached".freeze
  s.version = "2.10.0".freeze

  s.required_rubygems_version = Gem::Requirement.new(">= 0".freeze) if s.respond_to? :required_rubygems_version=
  s.require_paths = ["lib".freeze]
  s.authors = ["Jason Lee".freeze]
  s.date = "1980-01-02"
  s.description = "\n  The best solution for store global settings in Rails applications.\n\n  This gem will managing a table of \u0430 global key, value pairs easy. Think of it like a\n  global Hash stored in your database, that uses simple ActiveRecord like methods for manipulation.\n\n  Keep track of any global setting that you dont want to hard code into your rails app.\n  You can store any kind of object.  Strings, numbers, arrays, or any object.\n  ".freeze
  s.email = "huacnlee@gmail.com".freeze
  s.homepage = "https://github.com/huacnlee/rails-settings-cached".freeze
  s.licenses = ["MIT".freeze]
  s.required_ruby_version = Gem::Requirement.new(">= 3.2".freeze)
  s.rubygems_version = "3.6.9".freeze
  s.summary = "The best solution for store global settings in Rails applications.".freeze

  s.installed_by_version = "3.6.9".freeze

  s.specification_version = 4

  s.add_runtime_dependency(%q<railties>.freeze, [">= 7.0.0".freeze])
  s.add_runtime_dependency(%q<activerecord>.freeze, [">= 7.0.0".freeze])
  s.add_development_dependency(%q<pg>.freeze, [">= 0".freeze])
  s.add_development_dependency(%q<rake>.freeze, [">= 0".freeze])
  s.add_development_dependency(%q<minitest>.freeze, [">= 0".freeze])
  s.add_development_dependency(%q<rubocop>.freeze, [">= 0".freeze])
  s.add_development_dependency(%q<simplecov>.freeze, [">= 0".freeze])
  s.add_development_dependency(%q<simplecov-cobertura>.freeze, [">= 0".freeze])
  s.add_development_dependency(%q<sqlite3>.freeze, [">= 0".freeze])
end
