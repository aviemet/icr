# -*- encoding: utf-8 -*-
# stub: rspec-watcher 0.3.3 ruby lib

Gem::Specification.new do |s|
  s.name = "rspec-watcher".freeze
  s.version = "0.3.3".freeze

  s.required_rubygems_version = Gem::Requirement.new(">= 0".freeze) if s.respond_to? :required_rubygems_version=
  s.metadata = { "homepage_uri" => "https://github.com/Sorc96/rspec-watcher", "source_code_uri" => "https://github.com/Sorc96/rspec-watcher" } if s.respond_to? :metadata=
  s.require_paths = ["lib".freeze]
  s.authors = ["Matous Vokal".freeze]
  s.date = "2025-03-27"
  s.description = "Automatically runs specs in reaction to changes in files. Loads the project once and uses code reloading to get changes instead of starting a new process for every test run.".freeze
  s.email = ["matous.vokal@gmail.com".freeze]
  s.homepage = "https://github.com/Sorc96/rspec-watcher".freeze
  s.licenses = ["MIT".freeze]
  s.required_ruby_version = Gem::Requirement.new(">= 2.6.0".freeze)
  s.rubygems_version = "3.4.19".freeze
  s.summary = "Instant feedback for awesome TDD experience with RSpec.".freeze

  s.installed_by_version = "3.6.9".freeze

  s.specification_version = 4

  s.add_runtime_dependency(%q<rspec-core>.freeze, ["~> 3.0".freeze])
  s.add_runtime_dependency(%q<listen>.freeze, ["~> 3.0".freeze])
end
