package com.amol.studentmanagement;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.server.ResponseStatusException;

@Controller
public class StudentController {
    private static final String HOME = "redirect:/";
    private final StudentRepository repository;

    public StudentController(StudentRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/")
    public String list(Model model) {
        model.addAttribute("students", repository.findAll());
        model.addAttribute("student", new Student());
        model.addAttribute("action", "/students");
        return "index";
    }

    @GetMapping("/students/{id}/edit")
    public String edit(@PathVariable Long id, Model model) {
        model.addAttribute("students", repository.findAll());
        model.addAttribute("student", find(id));
        model.addAttribute("action", "/students/" + id);
        return "index";
    }

    @PostMapping("/students")
    public String add(StudentForm form) {
        save(new Student(), form);
        return HOME;
    }

    @PostMapping("/students/{id}")
    public String update(@PathVariable Long id, StudentForm form) {
        save(find(id), form);
        return HOME;
    }

    @PostMapping("/students/{id}/delete")
    public String delete(@PathVariable Long id) {
        repository.delete(find(id));
        return HOME;
    }

    private Student find(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private void save(Student student, StudentForm form) {
        student.update(form);
        repository.save(student);
    }
}
