package dev.livepolls.pollapi.poll;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
public class Poll {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String question;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    @OneToMany(mappedBy = "poll", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id")
    private List<PollOption> options = new ArrayList<>();

    protected Poll() {}

    public Poll(String question, List<String> optionTexts) {
        this.question = question;
        optionTexts.forEach(text -> options.add(new PollOption(this, text)));
    }

    public Long getId() { return id; }
    public String getQuestion() { return question; }
    public Instant getCreatedAt() { return createdAt; }
    public List<PollOption> getOptions() { return options; }

    public int getTotalVotes() {
        return options.stream().mapToInt(PollOption::getVotes).sum();
    }
}
